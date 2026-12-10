import { currentInvoiceAmounts } from "../currentInvoiceAmounts";

export interface AccountBalanceInvoice {
  debtor_id?: string | null;
  amount: number;
  amount_outstanding?: number | null;
  status: string;
  is_archived?: boolean | null;
}

const OPEN_STATUSES = new Set(["open", "inpaymentplan", "partiallypaid", "partially_paid"]);

/** Use the same revised outstanding amount as Invoice Detail, never debtor snapshots. */
export function accountInvoiceBalance(invoice: AccountBalanceInvoice): number {
  if (invoice.is_archived || !OPEN_STATUSES.has(invoice.status.toLowerCase())) return 0;
  return currentInvoiceAmounts({ ...invoice, amount_outstanding: invoice.amount_outstanding ?? null }).outstanding;
}

export function summarizeAccountInvoices(invoices: AccountBalanceInvoice[]) {
  const balances = new Map<string, { balance: number; count: number }>();
  for (const invoice of invoices) {
    if (!invoice.debtor_id) continue;
    const outstanding = accountInvoiceBalance(invoice);
    if (outstanding <= 0) continue;
    const summary = balances.get(invoice.debtor_id) ?? { balance: 0, count: 0 };
    summary.balance = Math.round((summary.balance + outstanding) * 100) / 100;
    summary.count += 1;
    balances.set(invoice.debtor_id, summary);
  }
  return balances;
}