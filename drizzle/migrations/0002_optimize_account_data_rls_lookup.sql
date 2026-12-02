-- Set-returning helper resolved once per query (InitPlan) so Postgres uses user_id B-tree indexes
CREATE OR REPLACE FUNCTION public.accessible_account_ids(p_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT p_user_id
  WHERE p_user_id IS NOT NULL
  UNION
  SELECT au.account_id
  FROM public.account_users au
  WHERE au.user_id = p_user_id
    AND au.status = 'active'
  UNION
  SELECT g.account_id
  FROM public.support_access_grants g
  WHERE g.revoked_at IS NULL
    AND g.expires_at > now()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = p_user_id AND p.is_admin = true
    )
  UNION
  SELECT g.account_id
  FROM public.support_access_assignments a
  JOIN public.support_users su
    ON su.id = a.support_user_id
   AND su.auth_user_id = p_user_id
   AND su.is_active = true
  JOIN public.support_access_grants g
    ON g.id = a.grant_id
   AND g.revoked_at IS NULL
   AND g.expires_at > now();
$function$;

REVOKE EXECUTE ON FUNCTION public.accessible_account_ids(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.accessible_account_ids(uuid) TO authenticated, service_role;

-- Update SELECT policies on invoices, debtors, and collection_tasks to use the indexed lookup
DROP POLICY IF EXISTS "Users can view own and team invoices" ON public.invoices;
CREATE POLICY "Users can view own and team invoices"
  ON public.invoices
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR user_id IN (SELECT public.accessible_account_ids((SELECT auth.uid())))
  );

DROP POLICY IF EXISTS "Authenticated users can view own and team debtors" ON public.debtors;
CREATE POLICY "Authenticated users can view own and team debtors"
  ON public.debtors
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR user_id IN (SELECT public.accessible_account_ids((SELECT auth.uid())))
  );

DROP POLICY IF EXISTS "Users can view own and team tasks" ON public.collection_tasks;
CREATE POLICY "Users can view own and team tasks"
  ON public.collection_tasks
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR user_id IN (SELECT public.accessible_account_ids((SELECT auth.uid())))
  );

-- Ensure user_id indexes exist on these three core tables
CREATE INDEX IF NOT EXISTS idx_invoices_user_id_due_date ON public.invoices (user_id, due_date DESC);
CREATE INDEX IF NOT EXISTS idx_debtors_user_id_company_name ON public.debtors (user_id, company_name);
CREATE INDEX IF NOT EXISTS idx_collection_tasks_user_id_created_at ON public.collection_tasks (user_id, created_at DESC);