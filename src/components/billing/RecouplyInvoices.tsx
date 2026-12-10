import { Fragment, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Download, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccountId } from "@/hooks/useAccountId";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface RecouplyInvoice {
  id: string; number: string | null; amount_due: number; amount_paid: number; status: string; currency?: string;
  hosted_invoice_url: string | null; invoice_pdf: string | null; period_start: string; period_end: string; created: string;
  lines?: { description: string | null; quantity: number | null; amount: number }[];
}

const money = (v: number, c = "USD") => { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: c }).format(v); } catch { return `${c} ${v.toFixed(2)}`; } };
const date = (v: string) => new Date(v).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });

function statusBadge(inv: RecouplyInvoice) {
  if (inv.status === "paid") return <Badge variant="secondary">Paid</Badge>;
  if (inv.status === "open") return <Badge variant="destructive">Open</Badge>;
  if (inv.status === "void") return <Badge variant="outline">Void</Badge>;
  if (inv.status === "uncollectible") return <Badge variant="destructive">Past due</Badge>;
  return <Badge variant="outline" className="capitalize">{inv.status}</Badge>;
}

export default function RecouplyInvoices() {
  const { accountId } = useAccountId();
  const [open, setOpen] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["recouply-invoices", accountId],
    enabled: !!accountId,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("get-usage-billing-history");
      if (error) throw error;
      return (data?.invoices ?? []) as RecouplyInvoice[];
    },
  });

  if (query.isError) return <div role="alert" className="text-sm text-destructive">Your Recouply.ai invoices could not be loaded. <Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button></div>;
  if (query.isLoading) return <p role="status" className="text-sm text-muted-foreground">Loading invoices…</p>;
  const invoices = query.data ?? [];
  if (!invoices.length) return <p className="py-4 text-sm text-muted-foreground">No invoices from Recouply.ai yet. Plan fees, overages and credit purchases will appear here once billed.</p>;

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader><TableRow>
          <TableHead>Invoice</TableHead><TableHead>Date</TableHead><TableHead>Period</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {invoices.map((inv) => <Fragment key={inv.id}>
            <TableRow>
              <TableCell className="font-medium">{inv.number ?? inv.id.slice(-8)}</TableCell>
              <TableCell>{date(inv.created)}</TableCell>
              <TableCell className="text-xs">{date(inv.period_start)} – {date(inv.period_end)}</TableCell>
              <TableCell>{money(inv.amount_due, inv.currency)}</TableCell>
              <TableCell>{statusBadge(inv)}</TableCell>
              <TableCell className="text-right whitespace-nowrap">
                {inv.status === "open" && inv.hosted_invoice_url && <Button size="sm" asChild className="mr-1"><a href={inv.hosted_invoice_url} target="_blank" rel="noopener noreferrer">Pay now<ExternalLink className="ml-1 h-3 w-3" /></a></Button>}
                {inv.invoice_pdf && <Button size="sm" variant="outline" asChild className="mr-1"><a href={inv.invoice_pdf} target="_blank" rel="noopener noreferrer"><Download className="mr-1 h-3 w-3" />PDF</a></Button>}
                <Button size="icon" variant="ghost" aria-label="Show invoice line items" aria-expanded={open === inv.id} onClick={() => setOpen(open === inv.id ? null : inv.id)}>
                  <ChevronDown className={`h-4 w-4 transition-transform ${open === inv.id ? "rotate-180" : ""}`} />
                </Button>
              </TableCell>
            </TableRow>
            {open === inv.id && <TableRow><TableCell colSpan={6} className="bg-muted/40 text-sm">
              {(inv.lines ?? []).length === 0 ? <p className="text-muted-foreground">No line items.</p> : (inv.lines ?? []).map((l, i) => (
                <div key={i} className="flex justify-between gap-4 py-1"><span>{l.description ?? "Item"}{l.quantity && l.quantity > 1 ? ` × ${l.quantity}` : ""}</span><span className="font-mono">{money(l.amount, inv.currency)}</span></div>
              ))}
              <div className="mt-1 flex justify-between border-t pt-1 font-medium"><span>Paid</span><span className="font-mono">{money(inv.amount_paid, inv.currency)}</span></div>
              <p className="mt-2 text-xs text-muted-foreground">Overage lines match the overage credits shown under Usage → Credit activity for the same month.</p>
            </TableCell></TableRow>}
          </Fragment>)}
        </TableBody>
      </Table>
    </div>
  );
}
