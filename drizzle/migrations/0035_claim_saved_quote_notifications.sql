UPDATE public.contact_requests SET notification_claimed_at = now() WHERE notification_claimed_at IS NULL;
CREATE OR REPLACE FUNCTION public.claim_contact_request_notification(p_request_id uuid, p_email text) RETURNS SETOF public.contact_requests LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
 UPDATE public.contact_requests SET notification_claimed_at = clock_timestamp()
 WHERE id = (SELECT id FROM public.contact_requests WHERE (p_request_id IS NULL OR id = p_request_id) AND email = lower(btrim(p_email)) AND notification_claimed_at IS NULL AND created_at > clock_timestamp() - interval '1 hour' ORDER BY created_at DESC, id LIMIT 1)
 AND notification_claimed_at IS NULL RETURNING *;
$$;
REVOKE ALL ON FUNCTION public.claim_contact_request_notification(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_contact_request_notification(uuid,text) TO service_role;