import { currentInvoiceAmounts } from "@/lib/currentInvoiceAmounts";
import { formatCurrency } from "@/lib/formatters";

export function CurrentInvoiceAmounts({ invoice }: { invoice: {
  amount: number;
  amount_outstanding: number | null;
  status: string;
  currency: string | null;
} }) {
  const { total, outstanding } = currentInvoiceAmounts(invoice);
  const currency = invoice.currency || "USD";
  return <>
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Current total</p>
      <p className="text-xl font-bold">{formatCurrency(total, currency)}</p>
    </div>
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide">Outstanding</p>
      <p className="text-lg font-semibold text-primary">{formatCurrency(outstanding, currency)}</p>
    </div>
  </>;
}