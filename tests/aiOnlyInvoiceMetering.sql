DO $$
DECLARE
  v_account uuid := '00000000-0000-0000-0000-000000000101';
  v_month text := to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM');
  v_usage public.invoice_usage%ROWTYPE;
  v_wallet public.asc606_credit_wallets%ROWTYPE;
  v_result jsonb;
BEGIN
  INSERT INTO public.profiles(id, email, plan_type, admin_override)
  VALUES (v_account, 'ai-only-test@example.invalid', 'free', false);
  INSERT INTO public.asc606_credit_wallets(account_id, balance_credits, overage_enabled)
  VALUES (v_account, 20, true);

  INSERT INTO public.invoice_usage(user_id, month, monthly_invoice_count)
  VALUES (v_account, v_month, 3);
  SELECT * INTO v_usage FROM public.invoice_usage WHERE user_id=v_account AND month=v_month;
  IF v_usage.live_contract_credits <> 0 OR v_usage.included_invoices_used <> 0 OR v_usage.overage_invoices <> 0 OR v_usage.overage_charges_total <> 0 THEN
    RAISE EXCEPTION 'Invoice tracking consumed credits';
  END IF;

  INSERT INTO public.live_contract_imports(id, user_id, status)
  VALUES ('00000000-0000-0000-0000-000000000102', v_account, 'active');
  UPDATE public.invoice_usage SET monthly_invoice_count=4 WHERE user_id=v_account AND month=v_month;
  SELECT * INTO v_usage FROM public.invoice_usage WHERE user_id=v_account AND month=v_month;
  IF v_usage.live_contract_count <> 1 OR v_usage.live_contract_credits <> 0 THEN
    RAISE EXCEPTION 'Live-contract tracking is not free';
  END IF;
  SELECT * INTO v_wallet FROM public.asc606_credit_wallets WHERE account_id=v_account;
  IF v_wallet.balance_credits <> 20 OR v_wallet.pending_overage_credits <> 0 THEN
    RAISE EXCEPTION 'Invoice/contract metering changed the wallet';
  END IF;
  IF EXISTS (SELECT 1 FROM public.asc606_credit_ledger WHERE account_id=v_account AND service='invoice_usage') THEN
    RAISE EXCEPTION 'Invoice metering wrote a charge';
  END IF;

  UPDATE public.profiles SET plan_type='launch' WHERE id=v_account;
  INSERT INTO public.plans(id, name, credit_allotment)
  VALUES ('00000000-0000-0000-0000-000000000103', 'launch', 50);
  v_result := public.consume_platform_credits(v_account, 1, 'ocr', NULL, NULL, 'AI-only test');
  IF (v_result->>'included_used')::numeric <> 1 OR (v_result->>'prepaid_used')::numeric <> 0 THEN
    RAISE EXCEPTION 'AI usage did not use the monthly AI allowance';
  END IF;
END $$;
