ALTER TABLE public.asc606_credit_ledger ADD COLUMN IF NOT EXISTS included_credits numeric NOT NULL DEFAULT 0;
COMMENT ON COLUMN public.asc606_credit_ledger.included_credits IS 'Monthly plan credits reserved by this service charge; historical charges are unchanged.';
CREATE OR REPLACE FUNCTION public.consume_platform_credits(_account_id uuid, _amount numeric, _service text, _user_id uuid DEFAULT NULL, _reference_id uuid DEFAULT NULL, _note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.asc606_credit_wallets%ROWTYPE; v_prepaid numeric; v_overage numeric; v_included numeric:=0; v_invoice numeric:=0; v_reserved numeric:=0; v_id uuid; v_method text; v_month text:=to_char(now() AT TIME ZONE 'UTC','YYYY-MM');
BEGIN
IF auth.uid() IS NOT NULL AND NOT public.can_write_as_account(auth.uid(),_account_id) THEN RAISE EXCEPTION 'Account access denied' USING ERRCODE='42501'; END IF;
IF _amount IS NULL OR _amount<=0 OR _amount::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Amount must be positive and finite'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(_account_id::text||v_month,0));
INSERT INTO public.asc606_credit_wallets(account_id) VALUES(_account_id) ON CONFLICT(account_id) DO NOTHING;
SELECT * INTO w FROM public.asc606_credit_wallets WHERE account_id=_account_id FOR UPDATE;
-- Invoice usage has already allocated its plan share in the term meter. ASC 606 retains its independent payment behavior.
IF _service IS DISTINCT FROM 'invoice_usage' AND _service IS DISTINCT FROM 'asc606' THEN
SELECT coalesce(monthly_invoice_count*2+live_contract_credits,0) INTO v_invoice FROM public.invoice_usage WHERE user_id=_account_id AND month=v_month;
SELECT coalesce(sum(included_credits),0) INTO v_reserved FROM public.asc606_credit_ledger WHERE account_id=_account_id AND created_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AND created_at<(date_trunc('month',now() AT TIME ZONE 'UTC')+interval '1 month') AT TIME ZONE 'UTC';
v_included:=least(_amount,greatest(public.invoice_credit_allowance(_account_id)-coalesce(v_invoice,0)-v_reserved,0));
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
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u public.invoice_usage%ROWTYPE; v_allowance numeric; v_available numeric; v_reserved numeric; v_delta numeric; v_result jsonb; v_contracts integer; v_used numeric; v_first boolean;
BEGIN
IF NEW.metering_version<>1 OR NEW.month<>to_char(now() AT TIME ZONE 'UTC','YYYY-MM') THEN RETURN NEW; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text||NEW.month,0));
SELECT * INTO u FROM public.invoice_usage WHERE id=NEW.id FOR UPDATE;
v_allowance:=public.invoice_credit_allowance(NEW.user_id);
SELECT coalesce(sum(included_credits),0) INTO v_reserved FROM public.asc606_credit_ledger WHERE account_id=NEW.user_id AND created_at>=date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AND created_at<(date_trunc('month',now() AT TIME ZONE 'UTC')+interval '1 month') AT TIME ZONE 'UTC';
v_available:=greatest(v_allowance-v_reserved,0);
SELECT NOT EXISTS (SELECT 1 FROM public.live_contract_usage_entries WHERE account_id=NEW.user_id AND month=NEW.month) INTO v_first;
INSERT INTO public.live_contract_usage_entries(account_id,contract_id,month,entry_reason)
SELECT NEW.user_id,l.id,NEW.month,CASE WHEN v_first OR l.created_at<date_trunc('month',now() AT TIME ZONE 'UTC') THEN 'opening_snapshot' ELSE 'added_in_term' END FROM public.live_contract_imports l WHERE l.user_id=NEW.user_id AND l.status IN ('imported','published','active') ON CONFLICT(account_id,month,contract_id) DO NOTHING;
SELECT count(*) INTO v_contracts FROM public.live_contract_usage_entries WHERE account_id=NEW.user_id AND month=NEW.month;
u.live_contract_count:=v_contracts; u.live_contract_credits:=v_contracts*5;
v_used:=u.monthly_invoice_count*2+u.live_contract_credits;
v_delta:=greatest(v_used-v_available-u.wallet_metered_credits,0);
IF v_delta>0 THEN
v_result:=public.consume_platform_credits(NEW.user_id,v_delta,'invoice_usage',auth.uid(),NULL,'Invoice and Live Contract usage '||NEW.month);
u.prepaid_credits_used:=u.prepaid_credits_used+(v_result->>'prepaid_used')::numeric;
u.wallet_overage_credits:=u.wallet_overage_credits+(v_result->>'overage_added')::numeric;
u.wallet_metered_credits:=u.wallet_metered_credits+v_delta;
END IF;
UPDATE public.invoice_usage SET prepaid_credits_used=u.prepaid_credits_used,wallet_overage_credits=u.wallet_overage_credits,wallet_metered_credits=u.wallet_metered_credits,credit_allowance=v_allowance,live_contract_count=u.live_contract_count,live_contract_credits=u.live_contract_credits,included_invoices_used=least(v_used,v_available)::integer,overage_invoices=u.wallet_overage_credits::integer,overage_charges_total=u.wallet_overage_credits WHERE id=u.id;
RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.monthly_platform_service_usage(p_account_id uuid,p_month text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT jsonb_build_object('credits_used',coalesce(sum(-delta) FILTER (WHERE delta<0),0),'included_used',coalesce(sum(included_credits),0),'prepaid_used',coalesce(sum(prepaid_credits),0),'overage_used',coalesce(sum(coalesce(overage_credits,CASE WHEN kind='overage_accrue' THEN -delta ELSE 0 END)),0)) FROM public.asc606_credit_ledger WHERE account_id=p_account_id AND service IS DISTINCT FROM 'invoice_usage' AND created_at>=to_date(p_month||'-01','YYYY-MM-DD')::timestamp AT TIME ZONE 'UTC' AND created_at<(to_date(p_month||'-01','YYYY-MM-DD')+interval '1 month')::timestamp AT TIME ZONE 'UTC';
$$;
REVOKE ALL ON FUNCTION public.monthly_platform_service_usage(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.monthly_platform_service_usage(uuid,text) TO service_role;