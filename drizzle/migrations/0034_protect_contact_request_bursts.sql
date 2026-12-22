ALTER TABLE public.contact_requests ADD COLUMN IF NOT EXISTS notification_claimed_at timestamptz;
CREATE INDEX IF NOT EXISTS contact_requests_email_time_idx ON public.contact_requests (lower(btrim(email)), created_at);
CREATE INDEX IF NOT EXISTS contact_requests_time_idx ON public.contact_requests (created_at);
CREATE OR REPLACE FUNCTION public.guard_contact_request_insert() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(724221, 1);
 NEW.created_at := clock_timestamp();
 NEW.email := lower(btrim(NEW.email));
 NEW.notification_claimed_at := NULL;
 IF EXISTS (SELECT 1 FROM public.contact_requests WHERE lower(btrim(email)) = NEW.email AND created_at > NEW.created_at - interval '1 hour') THEN
  RAISE EXCEPTION 'A request from this email was already received. Please try again after one hour.' USING ERRCODE = 'P0001';
 END IF;
 IF (SELECT count(*) FROM public.contact_requests WHERE created_at > NEW.created_at - interval '1 minute') >= 10 THEN
  RAISE EXCEPTION 'Too many requests right now. Please try again in a minute.' USING ERRCODE = 'P0001';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_contact_request_insert() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER guard_contact_request_insert BEFORE INSERT ON public.contact_requests FOR EACH ROW EXECUTE FUNCTION public.guard_contact_request_insert();