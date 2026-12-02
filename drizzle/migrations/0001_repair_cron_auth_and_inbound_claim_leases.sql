-- 1. Upgrade claim_inbound_emails_for_processing to reclaim stale processing locks (>10 min)
CREATE OR REPLACE FUNCTION public.claim_inbound_emails_for_processing(batch_limit integer DEFAULT 50)
RETURNS TABLE(id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  UPDATE inbound_emails
  SET status = 'processing',
      retry_count = COALESCE(inbound_emails.retry_count, 0) + 1,
      updated_at = now()
  WHERE inbound_emails.id IN (
    SELECT ie.id
    FROM inbound_emails ie
    WHERE ie.ai_summary IS NULL
      AND (
        ie.status IN ('received', 'linked')
        OR (ie.status = 'error' AND COALESCE(ie.retry_count, 0) < 3)
        OR (
          ie.status = 'processing'
          AND ie.updated_at < now() - interval '10 minutes'
          AND COALESCE(ie.retry_count, 0) < 3
        )
      )
    ORDER BY
      CASE WHEN ie.status IN ('received', 'linked') THEN 0 ELSE 1 END,
      ie.created_at ASC
    LIMIT batch_limit
    FOR UPDATE SKIP LOCKED
  )
  RETURNING inbound_emails.id;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_inbound_emails_for_processing(integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_inbound_emails_for_processing(integer) TO service_role;

-- 2. Remove duplicate unauthenticated 15-min catch-up job (10-min job already runs authenticated)
--    and repair daily scheduled-outreach-engine and daily-intelligence-reports jobs
DO $$
DECLARE
  v_secret text;
  v_base_url text;
  v_headers jsonb;
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'auto-send-approved-drafts-catchup') THEN
    PERFORM cron.unschedule('auto-send-approved-drafts-catchup');
  END IF;

  SELECT
    (regexp_match(command, '"X-Cron-Secret"\s*:\s*"([^"]+)"'))[1],
    (regexp_match(command, '(https://[a-z0-9-]+\.supabase\.co)'))[1]
  INTO v_secret, v_base_url
  FROM cron.job
  WHERE jobname = 'daily-cadence-scheduler'
  LIMIT 1;

  IF v_secret IS NOT NULL AND v_base_url IS NOT NULL THEN
    v_headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'X-Cron-Secret', v_secret
    );

    PERFORM cron.schedule(
      'scheduled-outreach-engine',
      '0 8 * * *',
      format(
        $cmd$SELECT net.http_post(url := %L, headers := %L::jsonb, body := %L::jsonb) AS request_id;$cmd$,
        v_base_url || '/functions/v1/scheduled-outreach-engine',
        v_headers::text,
        '{"trigger_type":"cron"}'
      )
    );

    PERFORM cron.schedule(
      'daily-intelligence-reports',
      '0 13 * * *',
      format(
        $cmd$SELECT net.http_post(url := %L, headers := %L::jsonb, body := '{}'::jsonb) AS request_id;$cmd$,
        v_base_url || '/functions/v1/daily-intelligence-reports',
        v_headers::text
      )
    );
  END IF;
END $$;