ALTER POLICY "Members read consumption services" ON public.consumption_services
  USING (enabled OR (SELECT public.is_recouply_admin((SELECT auth.uid()))));