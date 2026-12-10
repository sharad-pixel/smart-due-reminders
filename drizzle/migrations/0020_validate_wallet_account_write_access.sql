CREATE OR REPLACE FUNCTION public.consume_platform_credits(_account_id uuid, _amount numeric, _service text, _user_id uuid DEFAULT NULL, _reference_id uuid DEFAULT NULL, _note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.asc606_credit_wallets%ROWTYPE; v_prepaid numeric; v_overage numeric; v_id uuid; v_method text;
BEGIN
IF auth.uid() IS NOT NULL AND NOT public.can_write_as_account(auth.uid(),_account_id) THEN RAISE EXCEPTION 'Account access denied' USING ERRCODE='42501'; END IF;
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