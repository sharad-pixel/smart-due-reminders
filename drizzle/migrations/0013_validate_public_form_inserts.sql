DROP POLICY IF EXISTS "Anyone can create contact requests" ON public.contact_requests;
CREATE POLICY "Anyone can create valid contact requests" ON public.contact_requests FOR INSERT TO anon, authenticated
WITH CHECK (
  length(btrim(name)) BETWEEN 1 AND 200
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 320
  AND length(btrim(company)) BETWEEN 1 AND 200
  AND coalesce(length(message), 0) <= 5000
  AND coalesce(length(billing_system), 0) <= 200
  AND coalesce(length(monthly_invoices), 0) <= 100
  AND coalesce(length(team_size), 0) <= 100
);

DROP POLICY IF EXISTS "Anyone can insert assessment leads" ON public.assessment_leads;
CREATE POLICY "Anyone can insert valid assessment leads" ON public.assessment_leads FOR INSERT TO anon, authenticated
WITH CHECK (
  (email IS NULL OR (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 320))
  AND coalesce(length(name), 0) <= 200
  AND coalesce(length(company), 0) <= 200
  AND overdue_count >= 0 AND overdue_total >= 0
  AND length(age_band) <= 50 AND length(loss_pct_band) <= 50
);

DROP POLICY IF EXISTS "Allow public insert for access logging" ON public.ar_page_access_logs;
CREATE POLICY "Public can log AR page access" ON public.ar_page_access_logs FOR INSERT TO anon, authenticated
WITH CHECK (
  branding_settings_id IS NOT NULL
  AND coalesce(length(user_agent), 0) <= 1000
  AND coalesce(length(ip_address), 0) <= 100
);

DROP POLICY IF EXISTS "Anyone can unsubscribe" ON public.email_unsubscribes;
CREATE POLICY "Anyone can submit a valid unsubscribe" ON public.email_unsubscribes FOR INSERT TO anon, authenticated
WITH CHECK (
  email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 320
  AND coalesce(length(reason), 0) <= 2000
  AND coalesce(length(source), 0) <= 100
  AND coalesce(length(token), 0) <= 500
);

DROP POLICY IF EXISTS "Anyone can insert assessment events" ON public.assessment_events;
CREATE POLICY "Anyone can insert valid assessment events" ON public.assessment_events FOR INSERT TO anon, authenticated
WITH CHECK (
  length(btrim(event_type)) BETWEEN 1 AND 100
  AND coalesce(length(session_id), 0) <= 200
  AND coalesce(pg_column_size(metadata), 0) <= 20000
);

DROP POLICY IF EXISTS "Anyone can sign up for waitlist" ON public.waitlist_signups;
CREATE POLICY "Anyone can join waitlist with a valid email" ON public.waitlist_signups FOR INSERT TO anon, authenticated
WITH CHECK (
  email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 320
  AND coalesce(length(name), 0) <= 200
);