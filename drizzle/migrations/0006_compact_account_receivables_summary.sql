CREATE OR REPLACE FUNCTION public.account_receivables_summary(p_account_id uuid, p_today date)
RETURNS TABLE(debtor_id uuid, total_dpd bigint, dated_invoice_count bigint, overdue_count bigint, max_dpd integer, currencies text[])
LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
 SELECT i.debtor_id,
   coalesce(sum(greatest(0,p_today-i.due_date::date)) FILTER (WHERE i.due_date IS NOT NULL),0)::bigint,
   count(*) FILTER (WHERE i.due_date IS NOT NULL),
   count(*) FILTER (WHERE i.due_date::date < p_today),
   coalesce(max(greatest(0,p_today-i.due_date::date)) FILTER (WHERE i.due_date IS NOT NULL),0)::integer,
   array_agg(DISTINCT coalesce(i.currency,'USD'))::text[]
 FROM public.invoices i
 WHERE i.user_id=p_account_id AND i.status IN ('Open','PartiallyPaid','InPaymentPlan')
 GROUP BY i.debtor_id;
$$;
REVOKE ALL ON FUNCTION public.account_receivables_summary(uuid,date) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.account_receivables_summary(uuid,date) TO authenticated,service_role;