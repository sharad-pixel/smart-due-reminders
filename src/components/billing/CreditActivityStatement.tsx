import { Fragment, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccountId } from "@/hooks/useAccountId";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  creditActivityCsv, creditAllocation, explainCharge, paidFromLabel, serviceLabel, summarizeCreditActivity, type CreditLedgerRow,
} from "@/lib/billing/creditActivity";

const PAGE = 15;

export default function CreditActivityStatement({ month }: { month: string }) {
  const { accountId } = useAccountId();
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const valid = /^\d{4}-\d{2}$/.test(month);
  const query = useQuery({
    queryKey: ["credit-activity", accountId, month],
    enabled: !!accountId && valid,
    queryFn: async () => {
      const [y, m] = month.split("-").map(Number);
      const start = new Date(Date.UTC(y, m - 1, 1)).toISOString();
      const end = new Date(Date.UTC(y, m, 1)).toISOString();
      const { data, error } = await supabase.from("asc606_credit_ledger")
        .select("id, kind, service, delta, included_credits, prepaid_credits, overage_credits, reference_id, note, created_at")
        .eq("account_id", accountId!).gte("created_at", start).lt("created_at", end)
        .order("created_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return (data ?? []) as CreditLedgerRow[];
    },
  });

  const rows = query.data ?? [];
  const corrections = new Map<string, CreditLedgerRow[]>();
  rows.filter((r) => r.kind === "adjustment" && r.reference_id).forEach((r) => {
    corrections.set(r.reference_id!, [...(corrections.get(r.reference_id!) ?? []), r]);
  });
  const ids = new Set(rows.map((r) => r.id));
  const top = rows.filter((r) => !(r.kind === "adjustment" && r.reference_id && ids.has(r.reference_id)));
  const summary = summarizeCreditActivity(rows);
  const pageRows = top.slice(page * PAGE, (page + 1) * PAGE);

  const exportCsv = () => {
    const blob = new Blob([creditActivityCsv(rows)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `recouply-credit-activity-${month}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (query.isError) return <div role="alert" className="text-sm text-destructive">Credit activity could not be loaded. <Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button></div>;
  if (query.isLoading) return <p role="status" className="text-sm text-muted-foreground">Loading credit activity…</p>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["From plan credits", summary.plan], ["From prepaid wallet", summary.wallet], ["Billed as overage", summary.overage], ["Credits purchased", summary.purchased]].map(([label, v]) => (
          <div key={label as string} className="rounded-md border p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-semibold">{Number(v).toLocaleString()}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>AI, document scanning and report charges this term. Invoice and live-contract tracking is free; historical charges remain visible for audit.</span>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={!rows.length}><Download className="mr-1 h-4 w-4" />Export CSV</Button>
      </div>
      {!top.length ? <p className="py-4 text-sm text-muted-foreground">No credit activity for this month.</p> : <>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Date (UTC)</TableHead><TableHead>Activity</TableHead><TableHead>Credits</TableHead><TableHead>Paid from</TableHead><TableHead className="w-10" />
            </TableRow></TableHeader>
            <TableBody>
              {pageRows.map((r) => {
                const a = creditAllocation(r);
                const linked = corrections.get(r.id) ?? [];
                const credit = Number(r.delta) > 0 && r.kind !== "adjustment";
                return <Fragment key={r.id}>
                  <TableRow>
                    <TableCell className="text-xs">{new Date(r.created_at).toLocaleString("en-US", { timeZone: "UTC" })}</TableCell>
                    <TableCell><p className="font-medium">{credit ? "Prepaid credits added" : serviceLabel(r.service)}</p>
                      {linked.length > 0 && <Badge variant="outline" className="mt-1">Corrected</Badge>}</TableCell>
                    <TableCell className="font-mono">{credit ? `+${Number(r.delta)}` : a.total}</TableCell>
                    <TableCell>{credit ? "Wallet" : paidFromLabel(a)}</TableCell>
                    <TableCell><Button variant="ghost" size="icon" aria-label="How this was calculated" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>
                      <ChevronDown className={`h-4 w-4 transition-transform ${open === r.id ? "rotate-180" : ""}`} /></Button></TableCell>
                  </TableRow>
                  {open === r.id && <TableRow><TableCell colSpan={5} className="bg-muted/40 text-xs whitespace-normal">
                    <p className="font-medium">How this was calculated</p>
                    <p>{explainCharge(r)}</p>
                    {r.note && <p className="text-muted-foreground">{r.note}</p>}
                    {linked.map((c) => <p key={c.id} className="mt-1">↳ {new Date(c.created_at).toLocaleDateString("en-US", { timeZone: "UTC" })}: {explainCharge(c)}</p>)}
                  </TableCell></TableRow>}
                </Fragment>;
              })}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{page * PAGE + 1}–{Math.min((page + 1) * PAGE, top.length)} of {top.length} charges</span>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" aria-label="Previous credit activity page" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" aria-label="Next credit activity page" disabled={(page + 1) * PAGE >= top.length} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </>}
    </div>
  );
}
