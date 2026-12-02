DROP POLICY IF EXISTS "Users can view own and team invoices" ON public.invoices;
CREATE POLICY "Users can view own and team invoices"
  ON public.invoices
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT public.accessible_account_ids((SELECT auth.uid()))));

DROP POLICY IF EXISTS "Authenticated users can view own and team debtors" ON public.debtors;
CREATE POLICY "Authenticated users can view own and team debtors"
  ON public.debtors
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT public.accessible_account_ids((SELECT auth.uid()))));

DROP POLICY IF EXISTS "Users can view own and team tasks" ON public.collection_tasks;
CREATE POLICY "Users can view own and team tasks"
  ON public.collection_tasks
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT public.accessible_account_ids((SELECT auth.uid()))));

CREATE INDEX IF NOT EXISTS idx_invoices_user_active_due_date
  ON public.invoices (user_id, due_date DESC)
  WHERE is_archived = false;