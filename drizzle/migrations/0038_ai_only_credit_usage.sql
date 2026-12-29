-- AI-only credit usage: invoice and live-contract tracking is free.
-- Existing ledger rows and wallet balances are intentionally preserved.
-- This migration changes future metering only; it does not refund or rewrite history.

CREATE OR REPLACE FUNCTION public.invoice_credit_allowance(p_account_id uuid)
 RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE p public.profiles%ROWTYPE; v_base numeric;
BEGIN
SELECT * INTO p FROM public.profiles WHERE id=p_account_id;
IF lower(coalesce(p.email,''))='demo@recouply.ai' THEN RETURN 999999999; END IF;
IF p.admin_override AND p.invoice_limit IS NOT NULL THEN v_base:=p.invoice_limit;
ELSE
SELECT credit_allotment INTO v_base FROM public.plans WHERE id=p.plan_id;
IF v_base IS NULL THEN SELECT credit_allotment INTO v_base FROM public.plans WHERE name=p.plan_type::text; END IF;
IF v_base IS NULL THEN v_base:=CASE p.plan_type::text WHEN 'launch' THEN 50 WHEN 'solo_pro' THEN 25 WHEN 'starter' THEN 150 WHEN 'growth' THEN 500 WHEN 'professional' THEN 1500 WHEN 'pro' THEN 1500 WHEN 'enterprise' THEN -1 ELSE 0 END; END IF;
END IF;
IF v_base<0 THEN RETURN 999999999; END IF;
RETURN v_base;
END $function$;

CREATE OR REPLACE FUNCTION public.consume_platform_credits(_account_id uuid, _amount numeric, _service text, _user_id uuid DEFAULT NULL, _reference_id uuid DEFAULT NULL, _note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.asc606_credit_wallets%ROWTYPE; v_prepaid numeric; v_overage numeric; v_included numeric:=0; v_reserved numeric:=0; v_id uuid; v_method text; v_month text:=to_char(now() AT TIME ZONE 'UTC','YYYY-MM');
BEGIN
IF auth.uid() IS NOT NULL AND NOT public.can_write_as_account(auth.uid(),_account_id) THEN RAISE EXCEPTION 'Account access denied' USING ERRCODE='42501'; END IF;
IF _amount IS NULL OR _amount<=0 OR _amount::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Amount must be positive and finite'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(_account_id::text||v_month,0));
INSERT INTO public.asc606_credit_wallets(account_id) VALUES(_account_id) ON CONFLICT(account_id) DO NOTHING;
SELECT * INTO w FROM public.asc606_credit_wallets WHERE account_id=_account_id FOR UPDATE;
-- Invoice and live-contract tracking is free. AI services use only their own monthly allowance; ASC 606 retains its independent payment behavior.
IF _service IS DISTINCT FROM 'invoice_usage' AND _service IS DISTINCT FROM 'asc606' THEN
SELECT coalesce(sum(included_credits),0) INTO v_reserved FROM public.asc606_credit_ledger WHERE account_id=_account_id AND created_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AND created_at<(date_trunc('month',now() AT TIME ZONE 'UTC')+interval '1 month') AT TIME ZONE 'UTC';
v_included:=least(_amount,greatest(public.invoice_credit_allowance(_account_id)-v_reserved,0));
END IF;
v_prepaid:=least(greatest(w.balance_credits,0),_amount-v_included); v_overage:=_amount-v_included-v_prepaid;
IF v_overage>0 AND NOT w.overage_enabled THEN RAISE EXCEPTION 'Insufficient credits and overage disabled' USING ERRCODE='P0001'; END IF;
UPDATE public.asc606_credit_wallets SET balance_credits=balance_credits-v_prepaid,pending_overage_credits=pending_overage_credits+v_overage,lifetime_consumed=lifetime_consumed+_amount WHERE account_id=_account_id;
v_method:=CASE WHEN v_overage=0 THEN 'credits' WHEN v_prepaid+v_included=0 THEN 'overage' ELSE 'mixed' END;
INSERT INTO public.asc606_credit_ledger(account_id,delta,kind,service,reference_id,unit_price_cents,effective_unit_price_cents,created_by,note,prepaid_credits,overage_credits,included_credits)
VALUES(_account_id,-_amount,CASE WHEN v_prepaid+v_included>0 THEN 'consume' ELSE 'overage_accrue' END,_service,_reference_id,round((v_prepaid*80+v_overage*100)/_amount)::integer,(v_prepaid*80+v_overage*100)/_amount,coalesce(auth.uid(),_user_id),coalesce(_note,_service||' usage'),v_prepaid,v_overage,v_included) RETURNING id INTO v_id;
RETURN jsonb_build_object('method',v_method,'ledger_id',v_id,'new_balance',w.balance_credits-v_prepaid,'included_used',v_included,'prepaid_used',v_prepaid,'overage_added',v_overage);
END $$;
REVOKE ALL ON FUNCTION public.consume_platform_credits(uuid,numeric,text,uuid,uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.consume_platform_credits(uuid,numeric,text,uuid,uuid,text) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.meter_invoice_wallet_usage()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE u public.invoice_usage%ROWTYPE; v_contracts integer; v_first boolean;
BEGIN
IF NEW.metering_version<>1 OR NEW.month<>to_char(now() AT TIME ZONE 'UTC','YYYY-MM') THEN RETURN NEW; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text||NEW.month,0));
SELECT * INTO u FROM public.invoice_usage WHERE id=NEW.id FOR UPDATE;
SELECT NOT EXISTS (SELECT 1 FROM public.live_contract_usage_entries WHERE account_id=NEW.user_id AND month=NEW.month) INTO v_first;
INSERT INTO public.live_contract_usage_entries(account_id,contract_id,month,entry_reason)
SELECT NEW.user_id, l.id, NEW.month,
  CASE WHEN v_first OR l.created_at < date_trunc('month', now() AT TIME ZONE 'UTC') THEN 'opening_snapshot' ELSE 'added_in_term' END
FROM public.live_contract_imports l
WHERE l.user_id=NEW.user_id AND l.status IN ('imported','published','active')
ON CONFLICT (account_id,month,contract_id) DO NOTHING;
SELECT count(*) INTO v_contracts FROM public.live_contract_usage_entries WHERE account_id=NEW.user_id AND month=NEW.month;
UPDATE public.invoice_usage
SET live_contract_count=v_contracts, live_contract_credits=0,
    credit_allowance=public.invoice_credit_allowance(NEW.user_id),
    included_invoices_used=0, overage_invoices=0, overage_charges_total=0
WHERE id=u.id;
RETURN NEW;
END $function$;

COMMENT ON FUNCTION public.invoice_credit_allowance(uuid) IS 'Monthly AI-credit allowance; invoice and live-contract tracking is free.';
COMMENT ON FUNCTION public.meter_invoice_wallet_usage() IS 'Tracks invoice/contract counts without consuming credits.';
