-- 1. Remove duplicate triggers on public.invoices
DROP TRIGGER IF EXISTS trigger_auto_assign_workflow ON public.invoices;
DROP TRIGGER IF EXISTS update_debtor_balance_on_invoice_change ON public.invoices;

-- 2. Optimize update_debtor_balance() to skip no-op updates and compute in one scan
CREATE OR REPLACE FUNCTION public.update_debtor_balance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_target_debtor_id uuid;
  v_old_debtor_id uuid;
  v_total numeric;
  v_count integer;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.debtor_id IS NOT DISTINCT FROM OLD.debtor_id
       AND NEW.status IS NOT DISTINCT FROM OLD.status
       AND NEW.amount_outstanding IS NOT DISTINCT FROM OLD.amount_outstanding THEN
      RETURN NEW;
    END IF;
    v_target_debtor_id := NEW.debtor_id;
    IF OLD.debtor_id IS DISTINCT FROM NEW.debtor_id THEN
      v_old_debtor_id := OLD.debtor_id;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    v_target_debtor_id := OLD.debtor_id;
  ELSE
    v_target_debtor_id := NEW.debtor_id;
  END IF;

  IF v_target_debtor_id IS NOT NULL THEN
    SELECT COALESCE(SUM(amount_outstanding), 0), COUNT(*)::integer
    INTO v_total, v_count
    FROM public.invoices
    WHERE debtor_id = v_target_debtor_id
      AND status IN ('Open', 'InPaymentPlan', 'PartiallyPaid');

    UPDATE public.debtors
    SET current_balance = v_total,
        total_open_balance = v_total,
        open_invoices_count = v_count
    WHERE id = v_target_debtor_id;
  END IF;

  IF v_old_debtor_id IS NOT NULL THEN
    SELECT COALESCE(SUM(amount_outstanding), 0), COUNT(*)::integer
    INTO v_total, v_count
    FROM public.invoices
    WHERE debtor_id = v_old_debtor_id
      AND status IN ('Open', 'InPaymentPlan', 'PartiallyPaid');

    UPDATE public.debtors
    SET current_balance = v_total,
        total_open_balance = v_total,
        open_invoices_count = v_count
    WHERE id = v_old_debtor_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$function$;

-- 3. Deactivate active workflows on closed invoices
UPDATE public.ai_workflows w
SET is_active = false,
    updated_at = NOW()
FROM public.invoices i
WHERE w.invoice_id = i.id
  AND w.is_active = true
  AND i.status NOT IN ('Open', 'InPaymentPlan', 'PartiallyPaid');

-- 4. Deduplicate ai_workflows: keep the single newest row per invoice_id
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY invoice_id
      ORDER BY is_active DESC NULLS LAST, updated_at DESC NULLS LAST, created_at DESC NULLS LAST, id DESC
    ) AS rn
  FROM public.ai_workflows
)
DELETE FROM public.ai_workflows
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);

-- 5. Enforce at most one active workflow per invoice and speed active lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_ai_workflows_one_active_per_invoice
  ON public.ai_workflows (invoice_id)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_ai_workflows_active_user_invoice
  ON public.ai_workflows (user_id, invoice_id)
  WHERE is_active = true;

-- 6. Make auto_assign_invoice_to_workflow() idempotent and open-invoice scoped
CREATE OR REPLACE FUNCTION public.auto_assign_invoice_to_workflow()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  days_past_due INTEGER;
  age_bucket TEXT;
  workflow_record RECORD;
BEGIN
  IF NEW.status NOT IN ('Open', 'InPaymentPlan', 'PartiallyPaid') THEN
    RETURN NEW;
  END IF;

  IF NEW.due_date IS NULL THEN
    RETURN NEW;
  END IF;

  days_past_due := CURRENT_DATE - NEW.due_date;

  IF days_past_due < 0 THEN
    RETURN NEW;
  ELSIF days_past_due <= 30 THEN
    age_bucket := 'dpd_1_30';
  ELSIF days_past_due <= 60 THEN
    age_bucket := 'dpd_31_60';
  ELSIF days_past_due <= 90 THEN
    age_bucket := 'dpd_61_90';
  ELSIF days_past_due <= 120 THEN
    age_bucket := 'dpd_91_120';
  ELSIF days_past_due <= 150 THEN
    age_bucket := 'dpd_121_150';
  ELSE
    age_bucket := 'dpd_150_plus';
  END IF;

  SELECT id INTO workflow_record
  FROM public.collection_workflows
  WHERE (aging_bucket = age_bucket OR (days_past_due > 120 AND aging_bucket = 'dpd_121_plus'))
    AND is_active = true
    AND (user_id = NEW.user_id OR user_id IS NULL)
  ORDER BY user_id DESC NULLS LAST
  LIMIT 1;

  IF workflow_record.id IS NOT NULL THEN
    INSERT INTO public.ai_workflows (
      invoice_id,
      user_id,
      is_active,
      cadence_days,
      tone
    ) VALUES (
      NEW.id,
      NEW.user_id,
      true,
      '[]'::jsonb,
      'friendly'
    )
    ON CONFLICT (invoice_id) WHERE is_active = true DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;

-- 7. Also deactivate ai_workflows when an invoice closes
CREATE OR REPLACE FUNCTION public.handle_invoice_status_change_outreach()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status IN ('Paid', 'Canceled', 'Voided', 'Settled', 'WrittenOff', 'Credited', 'paid', 'canceled', 'cancelled', 'voided', 'void', 'settled')
     AND (OLD.status IS NULL OR OLD.status NOT IN ('Paid', 'Canceled', 'Voided', 'Settled', 'WrittenOff', 'Credited', 'paid', 'canceled', 'cancelled', 'voided', 'void', 'settled')) THEN

    UPDATE public.invoice_outreach
    SET is_active = false,
        completed_at = NOW(),
        updated_at = NOW()
    WHERE invoice_id = NEW.id
      AND is_active = true;

    UPDATE public.ai_workflows
    SET is_active = false,
        updated_at = NOW()
    WHERE invoice_id = NEW.id
      AND is_active = true;

  END IF;
  RETURN NEW;
END;
$function$;

-- 8. Bounded background log cleanup helper for cron.job_run_details and net._http_response
CREATE OR REPLACE FUNCTION public.cleanup_background_logs(
  p_retention_days integer DEFAULT 3,
  p_batch_limit integer DEFAULT 25000
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_days integer := GREATEST(1, COALESCE(p_retention_days, 3));
  v_limit integer := GREATEST(100, LEAST(COALESCE(p_batch_limit, 25000), 100000));
  v_cron_deleted integer := 0;
  v_http_deleted integer := 0;
  v_cron_error text := NULL;
  v_http_error text := NULL;
BEGIN
  BEGIN
    WITH doomed AS (
      SELECT runid
      FROM cron.job_run_details
      WHERE start_time < now() - make_interval(days => v_days)
      ORDER BY runid ASC
      LIMIT v_limit
    )
    DELETE FROM cron.job_run_details
    WHERE runid IN (SELECT runid FROM doomed);
    GET DIAGNOSTICS v_cron_deleted = ROW_COUNT;
  EXCEPTION WHEN OTHERS THEN
    v_cron_error := SQLERRM;
  END;

  BEGIN
    WITH doomed AS (
      SELECT id
      FROM net._http_response
      WHERE created < now() - make_interval(days => v_days)
      ORDER BY id ASC
      LIMIT v_limit
    )
    DELETE FROM net._http_response
    WHERE id IN (SELECT id FROM doomed);
    GET DIAGNOSTICS v_http_deleted = ROW_COUNT;
  EXCEPTION WHEN OTHERS THEN
    v_http_error := SQLERRM;
  END;

  RETURN jsonb_build_object(
    'retention_days', v_days,
    'batch_limit', v_limit,
    'cron_deleted', v_cron_deleted,
    'http_deleted', v_http_deleted,
    'cron_error', v_cron_error,
    'http_error', v_http_error
  );
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.cleanup_background_logs(integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_background_logs(integer, integer) TO service_role;