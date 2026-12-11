/** Invoice statuses that mean the invoice is no longer open for collection. */
const CLOSED_INVOICE_STATUSES = new Set([
  "paid", "settled", "canceled", "cancelled", "voided", "void", "writtenoff", "credited",
]);

export function isClosedInvoiceStatus(status: string | null | undefined): boolean {
  if (!status) return false;
  return CLOSED_INVOICE_STATUSES.has(status.toLowerCase().replace(/[_\s-]/g, ""));
}

type TaskLike = { id: string; status: string; invoices?: { status?: string | null } | null };

/** Tasks still active (not done/cancelled) whose linked invoice is closed. Limit to `onlyIds` when given. */
export function tasksForClosedInvoices<T extends TaskLike>(tasks: T[], onlyIds?: Set<string>): T[] {
  return tasks.filter(t =>
    (!onlyIds || onlyIds.has(t.id)) &&
    t.status !== "done" && t.status !== "cancelled" &&
    isClosedInvoiceStatus(t.invoices?.status),
  );
}
