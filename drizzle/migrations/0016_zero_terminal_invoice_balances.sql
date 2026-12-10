CREATE OR REPLACE FUNCTION public.enforce_terminal_invoice_zero_balance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF lower(NEW.status::text) IN (
    'paid', 'settled', 'canceled', 'cancelled',
    'voided', 'void', 'writtenoff', 'credited'
  ) THEN
    NEW.amount_outstanding := 0;
    NEW.normalized_status := 'terminal';
  END IF;

  RETURN NEW;
END;
$function$;

CREATE TRIGGER enforce_terminal_invoice_zero_balance
BEFORE INSERT OR UPDATE OF status, amount_outstanding
ON public.invoices
FOR EACH ROW
EXECUTE FUNCTION public.enforce_terminal_invoice_zero_balance();

UPDATE public.invoices
SET amount_outstanding = 0,
    normalized_status = 'terminal'
WHERE lower(status::text) IN (
    'paid', 'settled', 'canceled', 'cancelled',
    'voided', 'void', 'writtenoff', 'credited'
  )
  AND (
    amount_outstanding IS DISTINCT FROM 0
    OR normalized_status IS DISTINCT FROM 'terminal'
  );

WITH account_balances AS (
  SELECT
    d.id AS debtor_id,
    COALESCE(SUM(i.amount_outstanding) FILTER (
      WHERE i.status IN ('Open', 'InPaymentPlan', 'PartiallyPaid')
    ), 0) AS open_balance,
    COUNT(i.id) FILTER (
      WHERE i.status IN ('Open', 'InPaymentPlan', 'PartiallyPaid')
    )::integer AS open_count
  FROM public.debtors d
  LEFT JOIN public.invoices i ON i.debtor_id = d.id
  GROUP BY d.id
)
UPDATE public.debtors d
SET current_balance = b.open_balance,
    total_open_balance = b.open_balance,
    open_invoices_count = b.open_count
FROM account_balances b
WHERE d.id = b.debtor_id
  AND (
    d.current_balance IS DISTINCT FROM b.open_balance
    OR d.total_open_balance IS DISTINCT FROM b.open_balance
    OR d.open_invoices_count IS DISTINCT FROM b.open_count
  );