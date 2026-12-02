CREATE OR REPLACE FUNCTION public.confirm_stripe_email_connection(p_actor_id uuid, p_account_id uuid, p_debtor_id uuid, p_stripe_customer_id text, p_stripe_email text, p_confirmed boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_primary public.debtors%ROWTYPE; v_duplicate public.debtors%ROWTYPE; v_result jsonb;
BEGIN
  IF p_confirmed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Confirm that both records belong to the same customer' USING ERRCODE='22023'; END IF;
  IF p_actor_id IS NULL OR NOT public.can_write_as_account(p_actor_id, p_account_id) THEN RAISE EXCEPTION 'Write access required' USING ERRCODE='42501'; END IF;
  IF p_stripe_customer_id IS NULL OR p_stripe_customer_id !~ '^cus_[A-Za-z0-9]+$' OR nullif(lower(trim(p_stripe_email)), '') IS NULL THEN RAISE EXCEPTION 'Valid Stripe customer and email required' USING ERRCODE='22023'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_account_id::text || p_stripe_customer_id, 0));
  PERFORM id FROM public.debtors WHERE user_id=p_account_id AND (id=p_debtor_id OR stripe_customer_id=p_stripe_customer_id) ORDER BY id FOR UPDATE;
  SELECT * INTO v_primary FROM public.debtors WHERE id=p_debtor_id AND user_id=p_account_id;
  IF NOT FOUND OR v_primary.is_archived IS TRUE THEN RAISE EXCEPTION 'Active customer not found' USING ERRCODE='22023'; END IF;
  IF nullif(lower(trim(v_primary.email)), '') IS DISTINCT FROM lower(trim(p_stripe_email)) THEN RAISE EXCEPTION 'Customer emails no longer match; review again' USING ERRCODE='22023'; END IF;
  IF v_primary.stripe_customer_id IS NOT NULL AND v_primary.stripe_customer_id <> p_stripe_customer_id THEN RAISE EXCEPTION 'Customer is already linked to a different Stripe customer' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_duplicate FROM public.debtors WHERE user_id=p_account_id AND stripe_customer_id=p_stripe_customer_id AND id<>p_debtor_id;
  IF FOUND THEN
    IF nullif(lower(trim(v_duplicate.email)), '') IS DISTINCT FROM lower(trim(p_stripe_email)) THEN RAISE EXCEPTION 'Imported customer email does not match; use manual review' USING ERRCODE='22023'; END IF;
    UPDATE public.debtors SET stripe_customer_id=NULL, stripe_customer_linked_at=NULL WHERE id=v_duplicate.id AND user_id=p_account_id;
    v_result := public.merge_debtors(p_debtor_id, ARRAY[v_duplicate.id], p_account_id);
    IF (v_result->>'success') IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'Consolidation failed: %', v_result->>'error'; END IF;
  END IF;
  UPDATE public.debtors SET stripe_customer_id=p_stripe_customer_id, stripe_customer_linked_at=now() WHERE id=p_debtor_id AND user_id=p_account_id;
  INSERT INTO public.audit_logs(user_id,action_type,resource_type,resource_id,metadata) VALUES(p_actor_id,'link','debtor',p_debtor_id,jsonb_build_object('stripe_customer_id',p_stripe_customer_id,'email_match_confirmed',true,'merged_debtor_id',v_duplicate.id));
  RETURN jsonb_build_object('ok',true,'stripe_customer_id',p_stripe_customer_id,'merged',v_duplicate.id IS NOT NULL,'debtor_id',p_debtor_id);
END;
$$;
REVOKE ALL ON FUNCTION public.confirm_stripe_email_connection(uuid,uuid,uuid,text,text,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_stripe_email_connection(uuid,uuid,uuid,text,text,boolean) TO service_role;