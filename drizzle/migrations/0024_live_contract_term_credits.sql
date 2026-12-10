ALTER TABLE public.invoice_usage ADD COLUMN IF NOT EXISTS live_contract_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.invoice_usage ADD COLUMN IF NOT EXISTS live_contract_credits numeric NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.invoice_credit_allowance(p_account_id uuid)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p public.profiles%ROWTYPE; v_base numeric;
BEGIN
SELECT * INTO p FROM public.profiles WHERE id=p_account_id;
IF lower(coalesce(p.email,''))='demo@recouply.ai' THEN RETURN 999999999; END IF;
IF p.admin_override AND p.invoice_limit IS NOT NULL THEN v_base:=p.invoice_limit;
ELSE
SELECT credit_allotment INTO v_base FROM public.plans WHERE id=p.plan_id;
IF v_base IS NULL THEN SELECT credit_allotment INTO v_base FROM public.plans WHERE name=p.plan_type::text; END IF;
IF v_base IS NULL THEN v_base:=CASE p.plan_type::text WHEN 'launch' THEN 50 WHEN 'solo_pro' THEN 25 WHEN 'starter' THEN 150 WHEN 'growth' THEN 500 WHEN 'professional' THEN 1500 WHEN 'pro' THEN 1500 WHEN 'enterprise' THEN -1 ELSE 5 END; END IF;
END IF;
IF v_base<0 THEN RETURN 999999999; END IF;
RETURN v_base;
END $function$;

CREATE OR REPLACE FUNCTION public.meter_invoice_wallet_usage()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE u public.invoice_usage%ROWTYPE; v_allowance numeric; v_delta numeric; v_result jsonb; v_contracts integer; v_used numeric;
BEGIN
IF NEW.metering_version<>1 OR NEW.month<>to_char(now() AT TIME ZONE 'UTC','YYYY-MM') THEN RETURN NEW; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text||NEW.month,0));
SELECT * INTO u FROM public.invoice_usage WHERE id=NEW.id FOR UPDATE;
v_allowance:=public.invoice_credit_allowance(NEW.user_id);
SELECT count(*) INTO v_contracts FROM public.live_contract_imports WHERE user_id=NEW.user_id AND status NOT IN ('archived','rejected','deleted','duplicate','voided','void');
u.live_contract_count:=greatest(u.live_contract_count,v_contracts);
u.live_contract_credits:=u.live_contract_count*5;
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