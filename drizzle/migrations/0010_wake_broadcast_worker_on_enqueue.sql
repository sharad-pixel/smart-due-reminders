CREATE OR REPLACE FUNCTION public.wake_broadcast_worker() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_job bigint;
BEGIN
  IF NEW.status = 'pending' THEN
    PERFORM pg_advisory_xact_lock(82394102);
    SELECT jobid INTO v_job FROM cron.job WHERE jobname = 'process-broadcast-queue-every-minute';
    IF v_job IS NOT NULL THEN
      PERFORM cron.alter_job(v_job, active := true);
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.wake_broadcast_worker() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER wake_broadcast_worker_on_pending AFTER INSERT OR UPDATE OF status ON public.broadcast_recipients FOR EACH ROW WHEN (NEW.status = 'pending') EXECUTE FUNCTION public.wake_broadcast_worker();
CREATE OR REPLACE FUNCTION public.stop_idle_broadcast_worker() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_job bigint;
BEGIN
  PERFORM pg_advisory_xact_lock(82394102);
  IF EXISTS (SELECT 1 FROM public.broadcast_recipients WHERE status = 'pending') THEN RETURN false; END IF;
  SELECT jobid INTO v_job FROM cron.job WHERE jobname = 'process-broadcast-queue-every-minute';
  IF v_job IS NOT NULL THEN PERFORM cron.alter_job(v_job, active := false); END IF;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.stop_idle_broadcast_worker() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stop_idle_broadcast_worker() TO service_role;