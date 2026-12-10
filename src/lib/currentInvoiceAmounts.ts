import { TERMINAL_INVOICE_STATUSES } from "./invoiceStatuses";

/** The revised amount is authoritative; legacy header totals must not override it. */
export function currentInvoiceAmounts(invoice: {
  amount: number;
  amount_outstanding: number | null;
  status: string;
}) {
  const total = Number(invoice.amount);
  const settled = TERMINAL_INVOICE_STATUSES.some(status => status.toLowerCase() === invoice.status.toLowerCase());
  const outstanding = settled ? 0 : Math.max(0, Math.min(total, Number(invoice.amount_outstanding ?? total)));
  return { total, outstanding };
}