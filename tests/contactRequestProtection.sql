-- Run against a disposable database with migrations 0034 and 0035 applied.
-- No provider calls, production rows, or actual emails are involved.
DO $$
DECLARE request_id uuid; rejected boolean := false; claimed integer;
BEGIN
 INSERT INTO public.contact_requests(name,email,company,created_at,notification_claimed_at)
 VALUES ('Synthetic',' TEST@EXAMPLE.COM ','Synthetic', '2000-01-01',now()) RETURNING id INTO request_id;
 IF NOT EXISTS (SELECT 1 FROM public.contact_requests WHERE id=request_id AND email='test@example.com' AND created_at > now()-interval '1 minute' AND notification_claimed_at IS NULL) THEN RAISE EXCEPTION 'Server timestamp, normalization or claim reset failed'; END IF;
 BEGIN
  INSERT INTO public.contact_requests(name,email,company) VALUES ('Synthetic','test@example.com','Synthetic');
 EXCEPTION WHEN SQLSTATE 'P0001' THEN rejected := true;
 END;
 IF NOT rejected THEN RAISE EXCEPTION 'One request per email per hour was not enforced'; END IF;
 SELECT count(*) INTO claimed FROM public.claim_contact_request_notification(request_id,'TEST@EXAMPLE.COM');
 IF claimed <> 1 THEN RAISE EXCEPTION 'Saved request was not claimed'; END IF;
 SELECT count(*) INTO claimed FROM public.claim_contact_request_notification(request_id,'test@example.com');
 IF claimed <> 0 THEN RAISE EXCEPTION 'Repeated notification was not blocked'; END IF;
 SELECT count(*) INTO claimed FROM public.claim_contact_request_notification(gen_random_uuid(),'unknown@example.com');
 IF claimed <> 0 THEN RAISE EXCEPTION 'Unsaved request notified'; END IF;
END $$;
INSERT INTO public.contact_requests(name,email,company) SELECT 'Synthetic','synthetic-'||n||'@example.com','Synthetic' FROM generate_series(1,9) n;
DO $$
DECLARE rejected boolean := false;
BEGIN
 BEGIN
  INSERT INTO public.contact_requests(name,email,company) VALUES ('Synthetic','eleventh@example.com','Synthetic');
 EXCEPTION WHEN SQLSTATE 'P0001' THEN rejected := true;
 END;
 IF NOT rejected THEN RAISE EXCEPTION 'Ten total requests per minute was not enforced'; END IF;
END $$;