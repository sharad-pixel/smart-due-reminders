CREATE OR REPLACE FUNCTION public.charge_ai_report_refresh(p_account_id uuid,p_user_id uuid,p_request_id uuid,p_report_name text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_existing public.asc606_credit_ledger%ROWTYPE; v_result jsonb;
BEGIN
IF NOT public.can_write_as_account(p_user_id,p_account_id) THEN RAISE EXCEPTION 'Account access denied' USING ERRCODE='42501'; END IF;
IF p_request_id IS NULL OR p_report_name IS NULL OR length(p_report_name)>120 THEN RAISE EXCEPTION 'Invalid report refresh'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(p_account_id::text||p_request_id::text,0));
SELECT * INTO v_existing FROM public.asc606_credit_ledger WHERE account_id=p_account_id AND service='ai_report_refresh' AND reference_id=p_request_id LIMIT 1;
IF FOUND THEN RETURN jsonb_build_object('credits_charged',1,'already_charged',true,'ledger_id',v_existing.id); END IF;
v_result:=public.consume_platform_credits(p_account_id,1,'ai_report_refresh',p_user_id,p_request_id,p_report_name||' refresh · 1 credit');
RETURN v_result||jsonb_build_object('credits_charged',1,'already_charged',false);
END $$;
REVOKE ALL ON FUNCTION public.charge_ai_report_refresh(uuid,uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.charge_ai_report_refresh(uuid,uuid,uuid,text) TO service_role;
CREATE INDEX IF NOT EXISTS asc606_report_refresh_lookup ON public.asc606_credit_ledger(account_id,reference_id) WHERE service='ai_report_refresh';