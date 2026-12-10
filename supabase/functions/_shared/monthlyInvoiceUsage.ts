export function wasInvoiceActiveInMonth(invoice: { created_at: string; status: string; payment_date?: string | null; amount_outstanding?: number | null }, month: string) {
  const start = Date.parse(`${month}-01T00:00:00Z`);
  const [year, number] = month.split("-").map(Number);
  const end = Date.UTC(year, number, 1);
  const created = Date.parse(invoice.created_at);
  if (!Number.isFinite(start) || !Number.isFinite(created) || created >= end) return false;
  const status = invoice.status.toLowerCase().replace(/_/g, "");
  if (["open", "inpaymentplan", "partiallypaid"].includes(status)) return invoice.amount_outstanding !== 0;
  if (!["paid", "settled", "canceled", "cancelled", "void", "voided", "credited", "writtenoff"].includes(status)) return false;
  // Never invent settlement dates from updated_at (syncs can rewrite it).
  if (!invoice.payment_date) return false;
  return Date.parse(invoice.payment_date) >= start;
}

export function recordedMonthlyInvoiceCount(entries: ReadonlyArray<{ invoice_id: string; month: string }>, month: string) {
  return new Set(entries.filter((entry) => entry.month === month).map((entry) => entry.invoice_id)).size;
}