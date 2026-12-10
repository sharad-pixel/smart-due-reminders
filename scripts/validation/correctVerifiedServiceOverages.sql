-- Approved, one-time December 2026 correction. Original charges remain immutable.
-- Exact reviewed IDs only; no external payments, schema changes or AI calls.
WITH term_lock AS MATERIALIZED (
  SELECT pg_advisory_xact_lock(hashtextextended('63bf896d-0880-4635-a815-bb0af24e8448' || '2026-12',0))
), wallet AS MATERIALIZED (
  SELECT w.* FROM public.asc606_credit_wallets w CROSS JOIN term_lock
  WHERE w.account_id='63bf896d-0880-4635-a815-bb0af24e8448' FOR UPDATE OF w
), reviewed(id) AS (
  VALUES ('6a47b2e9-a15d-4f79-acac-7cb3e6bf3f98'::uuid),
    ('b5756d13-e960-4ffa-aa5d-9c7ff00bb1d2'::uuid),
    ('067bf6d2-dbef-4b31-8380-8b75ce0c91f3'::uuid),
    ('af26b3c1-3c3e-4e7d-84fb-87df5491cdc6'::uuid),
    ('d309b540-c83c-43f9-859c-7c406ea0cbc3'::uuid),
    ('887eb4a0-df61-4fb2-86cf-84af47ef6220'::uuid),
    ('b52c165c-89e8-47c5-9850-3b63ddef92a0'::uuid)
), eligible AS MATERIALIZED (
  SELECT l.* FROM public.asc606_credit_ledger l JOIN reviewed r ON r.id=l.id CROSS JOIN wallet w
  WHERE l.account_id=w.account_id AND l.created_at>='2026-12-01T00:00:00Z' AND l.created_at<'2027-01-01T00:00:00Z'
    AND l.service IN ('collection_intelligence','ai_report_refresh') AND l.kind='overage_accrue'
    AND l.delta=-1 AND coalesce(l.included_credits,0)=0 AND coalesce(l.prepaid_credits,0)=0
    AND coalesce(l.overage_credits,-l.delta)=1 AND l.stripe_invoice_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM public.ocr_usage_events o WHERE o.ledger_id=l.id AND o.stripe_reported)
    AND NOT EXISTS (SELECT 1 FROM public.asc606_credit_ledger a WHERE a.account_id=l.account_id AND a.kind='adjustment' AND a.reference_id=l.id)
), approved AS MATERIALIZED (
  SELECT w.account_id FROM wallet w JOIN public.invoice_usage u ON u.user_id=w.account_id AND u.month='2026-12'
  JOIN public.profiles p ON p.id=w.account_id
  WHERE (SELECT count(*) FROM eligible)=7 AND w.pending_overage_credits>=7
    AND to_char(now() AT TIME ZONE 'UTC','YYYY-MM')='2026-12'
    AND p.admin_override AND p.invoice_limit=1500 AND u.credit_allowance=1500
    AND u.credit_allowance-u.monthly_invoice_count*2-coalesce(u.live_contract_credits,0)
      -(SELECT coalesce(sum(included_credits),0) FROM public.asc606_credit_ledger WHERE account_id=w.account_id AND created_at>='2026-12-01T00:00:00Z' AND created_at<'2027-01-01T00:00:00Z')>=7
    AND NOT EXISTS (SELECT 1 FROM public.asc606_credit_ledger a WHERE a.account_id=w.account_id AND a.kind IN ('overage_invoice','overage_payment') AND a.created_at>='2026-12-01T00:00:00Z')
), adjustments AS (
  INSERT INTO public.asc606_credit_ledger(account_id,delta,kind,service,reference_id,created_by,note,included_credits,prepaid_credits,overage_credits,unit_price_cents,effective_unit_price_cents)
  SELECT e.account_id,0,'adjustment',e.service,e.id,e.account_id,
    'December 2026 verified correction: 1 overage credit reallocated to monthly plan; original charge '||e.id::text||' retained.',1,0,-1,0,0
  FROM eligible e JOIN approved a ON a.account_id=e.account_id RETURNING account_id,id,reference_id
), corrected_wallet AS (
  UPDATE public.asc606_credit_wallets w SET pending_overage_credits=w.pending_overage_credits-7
  FROM approved a WHERE w.account_id=a.account_id AND (SELECT count(*) FROM adjustments)=7
  RETURNING w.account_id,w.pending_overage_credits,w.balance_credits,w.lifetime_consumed
)
SELECT (SELECT count(*) FROM adjustments) AS corrected_charges,
  (SELECT jsonb_agg(to_jsonb(c)) FROM corrected_wallet c) AS wallet;