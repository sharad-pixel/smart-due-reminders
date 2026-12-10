import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAccountId } from "@/hooks/useAccountId";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import CreditActivityStatement from "./CreditActivityStatement";
import { invoiceActivityLabel, invoiceActorLabel, invoiceTermCategory, INVOICE_TERM_CREDITS } from "@/lib/invoiceUsageAudit";

const money = (value: number | null, currency: string) => {
  if (value === null) return "—";
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value); }
  catch { return `${currency} ${value.toFixed(2)}`; }
};

export default function InvoiceUsageAudit({ refreshKey }: { refreshKey: boolean }) {
  const { accountId } = useAccountId();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [view, setView] = useState("credits");
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "settled">("all");
  const pageSize = view === "counted" ? 15 : 10;
  const query = useQuery({
    queryKey: ["invoice-usage-audit", accountId, month, view, page, statusFilter, refreshKey],
    enabled: view !== "credits" && !!accountId && /^\d{4}-\d{2}$/.test(month),
    queryFn: async () => {
      if (!accountId) throw new Error("Account unavailable");
      if (month === new Date().toISOString().slice(0, 7)) {
        const { error } = await supabase.rpc("get_invoice_usage_month", { p_account_id: accountId });
        if (error) throw error;
      }
      if (view === "counted") {
        const { data, error } = await supabase.from("invoice_usage_entries")
          .select("id, invoice_id, invoice_number, entry_reason, first_counted_at")
          .eq("account_id", accountId).eq("month", month).order("first_counted_at", { ascending: false }).order("id")
          .limit(1000);
        if (error) throw error;
        const ids = (data ?? []).map((entry) => entry.invoice_id);
        const statusById = new Map<string, { status: string | null; amount_outstanding: number | null }>();
        for (let i = 0; i < ids.length; i += 200) {
          const { data: rows, error: invoiceError } = await supabase.from("invoices")
            .select("id, status, amount_outstanding").in("id", ids.slice(i, i + 200));
          if (invoiceError) throw invoiceError;
          (rows ?? []).forEach((row) => statusById.set(row.id, row));
        }
        const all = (data ?? []).map((entry) => {
          const invoice = statusById.get(entry.invoice_id);
          return { ...entry, status: invoice?.status ?? null, category: invoiceTermCategory(invoice?.status, invoice?.amount_outstanding) };
        });
        const summary = { open: all.filter((e) => e.category === "open").length, settled: all.filter((e) => e.category === "settled").length };
        const filtered = statusFilter === "all" ? all : all.filter((e) => e.category === statusFilter);
        return { entries: filtered.slice(page * pageSize, (page + 1) * pageSize), activity: [], count: filtered.length, summary };
      }
      let request = supabase.from("invoice_usage_activity").select("*", { count: "exact" })
        .eq("account_id", accountId).eq("month", view === "undated" ? "unknown" : month);
      if (view === "settlements") request = request.or("event_type.in.(settled,cleared,settlement_snapshot),and(event_type.in.(payment,credit,write_off),balance.eq.0)");
      const { data, error, count } = await request.order("occurred_at", { ascending: false }).order("id")
        .range(page * pageSize, (page + 1) * pageSize - 1);
      if (error) throw error;
      return { entries: [], activity: data ?? [], count: count ?? 0 };
    },
  });

  return (
    <section className="space-y-4 border-t pt-6" aria-label="Invoice usage audit">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">Credit & Invoice Activity</h3>
        <div className="flex items-center gap-2">
          <Input aria-label="Invoice activity month" type="month" value={month} max={new Date().toISOString().slice(0, 7)}
            className="w-44" onChange={(event) => { setMonth(event.target.value); setPage(0); }} />
          <Button variant="ghost" size="icon" aria-label="Refresh invoice activity" onClick={() => query.refetch()} disabled={query.isFetching}>
            <RefreshCw className={`h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>
      <Tabs value={view} onValueChange={(value) => { setView(value); setPage(0); }}>
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="credits">Credit activity</TabsTrigger>
          <TabsTrigger value="counted">Term credits</TabsTrigger>
          <TabsTrigger value="settlements">Settlements</TabsTrigger>
          <TabsTrigger value="activity">All activity</TabsTrigger>
          <TabsTrigger value="undated">Undated settlements</TabsTrigger>
        </TabsList>
      </Tabs>
      {view === "credits" && <CreditActivityStatement key={month} month={month} />}
      {view === "counted" && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {(["all", "open", "settled"] as const).map((key) => (
            <Button key={key} size="sm" variant={statusFilter === key ? "default" : "outline"} aria-pressed={statusFilter === key}
              onClick={() => { setStatusFilter(key); setPage(0); }}>
              {key === "all" ? "All" : key === "open" ? "Open" : "Settled"}
              {query.data?.summary && <span className="ml-1 opacity-80">
                ({key === "all" ? query.data.summary.open + query.data.summary.settled : query.data.summary[key]})
              </span>}
            </Button>
          ))}
          {query.data?.summary && <span className="text-muted-foreground">
            {((query.data.summary.open + query.data.summary.settled) * INVOICE_TERM_CREDITS).toLocaleString()} credits this term · {INVOICE_TERM_CREDITS} per invoice
          </span>}
        </div>
      )}
      {view === "credits" ? null : query.isError ? <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive">
        Invoice activity could not be loaded.
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>Retry</Button>
      </div> : query.isLoading ? <p role="status" className="text-sm text-muted-foreground">Loading invoice activity…</p>
        : !query.data?.count ? <p className="py-4 text-sm text-muted-foreground">No {view === "counted" ? "recorded invoice usage" : view === "settlements" ? "recorded settlements" : "recorded activity"} for this month.</p>
        : <>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow>
                <TableHead>Invoice</TableHead><TableHead>{view === "counted" ? "First counted" : "Activity"}</TableHead>
                <TableHead>{view === "counted" ? "Counted for" : "Details"}</TableHead>
                {view === "counted" && <><TableHead>Status this term</TableHead><TableHead>Credits</TableHead></>}
                {view !== "counted" && <><TableHead>By</TableHead><TableHead>Date (UTC)</TableHead></>}
              </TableRow></TableHeader>
              <TableBody>
                {query.data.entries.map((entry) => <TableRow key={entry.id}>
                  <TableCell><Link className="text-primary underline" to={`/invoices/${entry.invoice_id}`}>{entry.invoice_number ?? entry.invoice_id.slice(0, 8)}</Link></TableCell>
                  <TableCell>{new Date(entry.first_counted_at).toLocaleString("en-US", { timeZone: "UTC" })}</TableCell>
                  <TableCell>{entry.entry_reason === "opening_snapshot" ? "Opening snapshot" : "Added during term"}</TableCell>
                  <TableCell><Badge variant={entry.category === "settled" ? "secondary" : "outline"}>{entry.category === "settled" ? "Settled" : "Open"}</Badge>
                    {entry.status && <span className="ml-2 text-xs text-muted-foreground">{entry.status}</span>}</TableCell>
                  <TableCell>{INVOICE_TERM_CREDITS}</TableCell>
                </TableRow>)}
                {query.data.activity.map((event) => <TableRow key={event.id}>
                  <TableCell className="align-top"><Link className="text-primary underline" to={`/invoices/${event.invoice_id}`}>{event.invoice_number ?? event.invoice_id.slice(0, 8)}</Link></TableCell>
                  <TableCell className="min-w-36 align-top"><p className="font-medium">{invoiceActivityLabel(event)}</p>
                    {event.previous_status && <p className="text-xs text-muted-foreground">{event.previous_status} → {event.status}</p>}
                    {event.historical && <Badge variant="outline" className="mt-1">Historical record</Badge>}
                  </TableCell>
                  <TableCell className="min-w-52 max-w-sm whitespace-normal align-top text-xs">
                    {event.amount !== null && <p>Amount: {money(event.amount, event.currency)}</p>}
                    <p>Balance: {event.previous_balance !== null && `${money(event.previous_balance, event.currency)} → `}{money(event.balance, event.currency)}</p>
                    <p>Source: {event.source ?? "Not recorded"}</p>
                    {event.payment_method && <p>Method: {event.payment_method}</p>}
                    {event.reference_number && <p className="break-words">Reference: {event.reference_number}</p>}
                    {event.reason && <p className="break-words">Reason: {event.reason}</p>}
                    {event.notes && <p className="mt-1 break-words text-muted-foreground">{event.notes}</p>}
                  </TableCell>
                  <TableCell className="min-w-32 max-w-48 whitespace-normal break-words align-top">{invoiceActorLabel(event)}</TableCell>
                  <TableCell className="min-w-40 align-top text-xs">{event.month === "unknown" ? "Date not recorded" : new Date(event.occurred_at).toLocaleString("en-US", { timeZone: "UTC" })}</TableCell>
                </TableRow>)}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>{page * pageSize + 1}–{Math.min((page + 1) * pageSize, query.data.count)} of {query.data.count} {view === "counted" ? "invoices" : "events"}</span>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" aria-label="Previous invoice activity page" disabled={page === 0 || query.isFetching} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="icon" aria-label="Next invoice activity page" disabled={(page + 1) * pageSize >= query.data.count || query.isFetching} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </>}
    </section>
  );
}