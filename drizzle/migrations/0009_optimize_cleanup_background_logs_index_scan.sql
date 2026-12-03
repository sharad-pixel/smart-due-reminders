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
  v_cutoff timestamptz := now() - make_interval(days => v_days);
  v_cron_deleted integer := 0;
  v_http_deleted integer := 0;
  v_cron_error text := NULL;
  v_http_error text := NULL;
BEGIN
  BEGIN
    WITH oldest AS (
      SELECT runid, start_time
      FROM cron.job_run_details
      ORDER BY runid ASC
      LIMIT v_limit
    )
    DELETE FROM cron.job_run_details
    WHERE runid IN (
      SELECT runid FROM oldest WHERE start_time < v_cutoff
    );
    GET DIAGNOSTICS v_cron_deleted = ROW_COUNT;
  EXCEPTION WHEN OTHERS THEN
    v_cron_error := SQLERRM;
  END;

  BEGIN
    WITH doomed AS (
      SELECT ctid
      FROM net._http_response
      WHERE created < v_cutoff
      ORDER BY created ASC
      LIMIT v_limit
    )
    DELETE FROM net._http_response
    WHERE ctid IN (SELECT ctid FROM doomed);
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