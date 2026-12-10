REVOKE EXECUTE ON FUNCTION public.cleanup_support_access_log() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_support_access_log() TO service_role;

CREATE OR REPLACE FUNCTION public.get_safe_team_profile(p_account_id uuid)
 RETURNS TABLE(id uuid, email text, name text, company_name text, avatar_url text, plan_type text, business_name text, subscription_status text, trial_ends_at timestamp with time zone, billing_interval text, stripe_customer_id text, stripe_subscription_id text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT p.id, p.email, p.name, p.company_name, p.avatar_url, p.plan_type, p.business_name,
         p.subscription_status, p.trial_ends_at, p.billing_interval, p.stripe_customer_id, p.stripe_subscription_id
  FROM profiles p
  WHERE p.id = p_account_id
    AND (
      auth.role() = 'service_role'
      OR p_account_id = auth.uid()
      OR public.is_team_member_of_account(auth.uid(), p_account_id)
      OR public.is_recouply_admin(auth.uid())
    );
$function$;
REVOKE EXECUTE ON FUNCTION public.get_safe_team_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_safe_team_profile(uuid) TO authenticated, service_role;