CREATE TABLE IF NOT EXISTS public.live_contract_usage_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL,
  contract_id uuid NOT NULL,
  month text NOT NULL,
  entry_reason text NOT NULL DEFAULT 'added_in_term',
  first_counted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, month, contract_id)
);
ALTER TABLE public.live_contract_usage_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read their account contract usage" ON public.live_contract_usage_entries
  FOR SELECT TO authenticated USING (account_id IN (SELECT public.accessible_account_ids((SELECT auth.uid()))));
REVOKE INSERT, UPDATE, DELETE ON public.live_contract_usage_entries FROM anon, authenticated;
GRANT ALL ON public.live_contract_usage_entries TO service_role;

CREATE OR REPLACE FUNCTION public.meter_invoice_wallet_usage()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE u public.invoice_usage%ROWTYPE; v_allowance numeric; v_delta numeric; v_result jsonb; v_contracts integer; v_used numeric; v_first boolean;
BEGIN
IF NEW.metering_version<>1 OR NEW.month<>to_char(now() AT TIME ZONE 'UTC','YYYY-MM') THEN RETURN NEW; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text||NEW.month,0));
SELECT * INTO u FROM public.invoice_usage WHERE id=NEW.id FOR UPDATE;
v_allowance:=public.invoice_credit_allowance(NEW.user_id);
SELECT NOT EXISTS (SELECT 1 FROM public.live_contract_usage_entries WHERE account_id=NEW.user_id AND month=NEW.month) INTO v_first;
INSERT INTO public.live_contract_usage_entries(account_id,contract_id,month,entry_reason)
SELECT NEW.user_id, l.id, NEW.month,
  CASE WHEN v_first OR l.created_at < date_trunc('month', now() AT TIME ZONE 'UTC') THEN 'opening_snapshot' ELSE 'added_in_term' END
FROM public.live_contract_imports l
WHERE l.user_id=NEW.user_id AND l.status IN ('imported','published','active')
ON CONFLICT (account_id,month,contract_id) DO NOTHING;
SELECT count(*) INTO v_contracts FROM public.live_contract_usage_entries WHERE account_id=NEW.user_id AND month=NEW.month;
u.live_contract_count:=v_contracts;
u.live_contract_credits:=v_contracts*5;
v_used:=u.monthly_invoice_count*2+u.live_contract_credits;
v_delta:=greatest(v_used-v_allowance-u.wallet_metered_credits,0);
IF v_delta>0 THEN
v_result:=public.consume_platform_credits(NEW.user_id,v_delta,'invoice_usage',auth.uid(),NULL,'Invoice and Live Contract usage '||NEW.month);
u.prepaid_credits_used:=u.prepaid_credits_used+(v_result->>'prepaid_used')::numeric;
u.wallet_overage_credits:=u.wallet_overage_credits+(v_result->>'overage_added')::numeric;
u.wallet_metered_credits:=u.wallet_metered_credits+v_delta;
END IF;
UPDATE public.invoice_usage SET prepaid_credits_used=u.prepaid_credits_used,wallet_overage_credits=u.wallet_overage_credits,wallet_metered_credits=u.wallet_metered_credits,credit_allowance=v_allowance,live_contract_count=u.live_contract_count,live_contract_credits=u.live_contract_credits,included_invoices_used=least(v_used,v_allowance)::integer,overage_invoices=u.wallet_overage_credits::integer,overage_charges_total=u.wallet_overage_credits WHERE id=u.id;
RETURN NEW;
END $function$;