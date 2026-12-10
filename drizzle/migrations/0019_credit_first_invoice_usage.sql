ALTER TABLE public.asc606_credit_ledger ADD COLUMN prepaid_credits numeric, ADD COLUMN overage_credits numeric, ADD COLUMN effective_unit_price_cents numeric;
COMMENT ON COLUMN public.asc606_credit_ledger.unit_price_cents IS 'Legacy rounded price for compatibility; use effective_unit_price_cents for precise mixed credit allocation.';
ALTER TABLE public.invoice_usage ADD COLUMN prepaid_credits_used numeric NOT NULL DEFAULT 0, ADD COLUMN wallet_overage_credits numeric NOT NULL DEFAULT 0, ADD COLUMN wallet_metered_credits numeric NOT NULL DEFAULT 0, ADD COLUMN credit_allowance numeric;
CREATE OR REPLACE FUNCTION public.consume_platform_credits(_account_id uuid, _amount numeric, _service text, _user_id uuid DEFAULT NULL, _reference_id uuid DEFAULT NULL, _note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.asc606_credit_wallets%ROWTYPE; v_prepaid numeric; v_overage numeric; v_id uuid; v_method text;
BEGIN
IF auth.uid() IS NOT NULL AND NOT public.can_write_as_account(_account_id) THEN RAISE EXCEPTION 'Account access denied' USING ERRCODE='42501'; END IF;
IF _amount IS NULL OR _amount<=0 THEN RAISE EXCEPTION 'Amount must be positive'; END IF;
INSERT INTO public.asc606_credit_wallets(account_id) VALUES(_account_id) ON CONFLICT(account_id) DO NOTHING;
SELECT * INTO w FROM public.asc606_credit_wallets WHERE account_id=_account_id FOR UPDATE;
v_prepaid:=least(greatest(w.balance_credits,0),_amount); v_overage:=_amount-v_prepaid;
IF v_overage>0 AND NOT w.overage_enabled THEN RAISE EXCEPTION 'Insufficient credits and overage disabled' USING ERRCODE='P0001'; END IF;
UPDATE public.asc606_credit_wallets SET balance_credits=balance_credits-v_prepaid,pending_overage_credits=pending_overage_credits+v_overage,lifetime_consumed=lifetime_consumed+_amount WHERE account_id=_account_id;
v_method:=CASE WHEN v_overage=0 THEN 'credits' WHEN v_prepaid=0 THEN 'overage' ELSE 'mixed' END;
INSERT INTO public.asc606_credit_ledger(account_id,delta,kind,service,reference_id,unit_price_cents,effective_unit_price_cents,created_by,note,prepaid_credits,overage_credits)
VALUES(_account_id,-_amount,CASE WHEN v_prepaid>0 THEN 'consume' ELSE 'overage_accrue' END,_service,_reference_id,round((v_prepaid*80+v_overage*100)/_amount)::integer,(v_prepaid*80+v_overage*100)/_amount,coalesce(auth.uid(),_user_id),coalesce(_note,_service||' usage'),v_prepaid,v_overage) RETURNING id INTO v_id;
RETURN jsonb_build_object('method',v_method,'ledger_id',v_id,'new_balance',w.balance_credits-v_prepaid,'prepaid_used',v_prepaid,'overage_added',v_overage);
END $$;
REVOKE ALL ON FUNCTION public.consume_platform_credits(uuid,numeric,text,uuid,uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.consume_platform_credits(uuid,numeric,text,uuid,uuid,text) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.invoice_credit_allowance(p_account_id uuid)
RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.profiles%ROWTYPE; v_base numeric; v_contracts integer;
BEGIN
SELECT * INTO p FROM public.profiles WHERE id=p_account_id;
IF lower(coalesce(p.email,''))='demo@recouply.ai' THEN RETURN 999999999; END IF;
IF p.admin_override AND p.invoice_limit IS NOT NULL THEN v_base:=p.invoice_limit;
ELSE
SELECT invoice_limit INTO v_base FROM public.plans WHERE id=p.plan_id;
IF v_base IS NULL THEN SELECT invoice_limit INTO v_base FROM public.plans WHERE name=p.plan_type::text; END IF;
IF v_base IS NULL THEN v_base:=CASE p.plan_type::text WHEN 'solo_pro' THEN 25 WHEN 'starter' THEN 100 WHEN 'growth' THEN 300 WHEN 'professional' THEN 500 WHEN 'pro' THEN 500 WHEN 'enterprise' THEN 10000 ELSE 5 END; END IF;
END IF;
IF v_base<0 THEN RETURN 999999999; END IF;
SELECT count(*) INTO v_contracts FROM public.live_contract_imports WHERE user_id=p_account_id AND status NOT IN ('archived','rejected','deleted','duplicate');
RETURN v_base+v_contracts*5;
END $$;
REVOKE ALL ON FUNCTION public.invoice_credit_allowance(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.invoice_credit_allowance(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.meter_invoice_wallet_usage()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE u public.invoice_usage%ROWTYPE; v_allowance numeric; v_delta numeric; v_result jsonb;
BEGIN
IF NEW.metering_version<>1 OR NEW.month<>to_char(now() AT TIME ZONE 'UTC','YYYY-MM') THEN RETURN NEW; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text||NEW.month,0));
SELECT * INTO u FROM public.invoice_usage WHERE id=NEW.id FOR UPDATE;
v_allowance:=public.invoice_credit_allowance(NEW.user_id);
v_delta:=greatest(u.monthly_invoice_count*2-v_allowance-u.wallet_metered_credits,0);
IF v_delta>0 THEN
v_result:=public.consume_platform_credits(NEW.user_id,v_delta,'invoice_usage',auth.uid(),NULL,'Invoice usage '||NEW.month);
u.prepaid_credits_used:=u.prepaid_credits_used+(v_result->>'prepaid_used')::numeric;
u.wallet_overage_credits:=u.wallet_overage_credits+(v_result->>'overage_added')::numeric;
u.wallet_metered_credits:=u.wallet_metered_credits+v_delta;
END IF;
UPDATE public.invoice_usage SET prepaid_credits_used=u.prepaid_credits_used,wallet_overage_credits=u.wallet_overage_credits,wallet_metered_credits=u.wallet_metered_credits,credit_allowance=v_allowance,included_invoices_used=least(u.monthly_invoice_count*2,v_allowance)::integer,overage_invoices=u.wallet_overage_credits::integer,overage_charges_total=u.wallet_overage_credits WHERE id=u.id;
RETURN NEW;
END $$;
CREATE TRIGGER meter_invoice_wallet_usage AFTER INSERT OR UPDATE OF monthly_invoice_count ON public.invoice_usage FOR EACH ROW EXECUTE FUNCTION public.meter_invoice_wallet_usage();
REVOKE ALL ON FUNCTION public.meter_invoice_wallet_usage() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.meter_invoice_wallet_usage() TO service_role;