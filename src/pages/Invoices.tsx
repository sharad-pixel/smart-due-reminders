import { useState, useEffect, useMemo } from "react";
import { getInvoiceStatusColor as getStatusColor } from "@/lib/invoiceStatuses";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useAccountId } from "@/hooks/useAccountId";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAllInvoicesPaginated } from "@/lib/supabase/invoices";
import { fetchDebtorsList } from "@/lib/supabase/debtors";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, X, ListChecks, Download, AlertTriangle } from "lucide-react";

const LOCAL_SOURCES = ["recouply_manual", "csv_upload", "google_sheets", "manual"];
const SOURCE_LABELS: Record<string, string> = {
  stripe: "Stripe",
  quickbooks: "QuickBooks",
  xero: "Xero",
  netsuite: "NetSuite",
  sage_intacct: "Sage Intacct",
  salesforce: "Salesforce",
};
import { useNavigate, useSearchParams } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";

import { useOnboardingStatus } from "@/hooks/useOnboardingStatus";
import { SetupRequiredBadge } from "@/components/onboarding/SetupRequiredBadge";
import { PersonaAvatar } from "@/components/ai/PersonaAvatar";
import { getPersonaByDaysPastDue } from "@/lib/personaConfig";
import { SortableTableHead, useSorting } from "@/components/ui/sortable-table-head";
import { AIInsightsCard } from "@/components/ai/AIInsightsCard";
import { CreateInvoiceModal } from "@/components/invoices/CreateInvoiceModal";
import { IntegrationSourceBadge } from "@/components/integrations/IntegrationSourceBanner";
import { ApplyPaymentButton } from "@/components/invoices/ApplyPaymentButton";

interface Invoice {
  id: string;
  reference_id: string;
  invoice_number: string;
  amount: number;
  amount_outstanding: number | null;
  issue_date: string;
  due_date: string;
  payment_terms: string | null;
  status: string;
  last_contact_date: string | null;
  debtor_id: string;
  integration_source: string | null;
  has_local_overrides: boolean | null;
  currency: string | null;
  debtors?: { company_name: string };
  ai_workflows?: Array<{
    id: string;
    is_active: boolean;
  }>;
}

const getCurrencySymbol = (currency: string) => {
  const symbols: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", CAD: "CA$", AUD: "A$" };
  return symbols[currency] || `${currency} `;
};

interface Debtor {
  id: string;
  company_name: string;
}

const Invoices = () => {
  usePageTitle("Invoices");
  const navigate = useNavigate();
  const onboardingStatus = useOnboardingStatus();
  const [searchParams] = useSearchParams();
  const debtorIdFromUrl = searchParams.get('debtor');
  const agingFromUrl = searchParams.get('aging');
  
  const queryClient = useQueryClient();
  const { accountId, userId } = useAccountId();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(() => {
    const saved = localStorage.getItem("invoiceStatusFilter");
    return saved || "all";
  });
  const [ageBucketFilter, setAgeBucketFilter] = useState<string>(agingFromUrl === '60plus' ? '60plus' : 'all');
  const [debtorFilter, setDebtorFilter] = useState<string>(debtorIdFromUrl || "all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [currencyFilter, setCurrencyFilter] = useState<string>("all");
  const [scheduledFilter, setScheduledFilter] = useState<string>("all");

  // Fetch closed invoices when the user is searching, filtering by a closed status,
  // or viewing "all" — otherwise the search/filters can't surface Paid/Canceled/etc.
  const ACTIVE_STATUSES_SET = new Set(["Open", "PartiallyPaid", "InPaymentPlan", "Disputed", "FinalInternalCollections"]);
  const includeClosed = !!searchTerm.trim() || statusFilter === "all" || !ACTIVE_STATUSES_SET.has(statusFilter);

  const { data: queryData, isLoading: loading } = useQuery({
    queryKey: ["invoices-page-data", userId, accountId, includeClosed],
    enabled: Boolean(userId && accountId),
    queryFn: async () => {
      if (!accountId) throw new Error("No effective account available");
      const [allInvoices, debtorsList] = await Promise.all([
        fetchAllInvoicesPaginated({ includeClosed, accountId }),
        fetchDebtorsList(accountId),
      ]);
      return { invoices: allInvoices as any as Invoice[], debtors: debtorsList };
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  const invoices = useMemo(() => queryData?.invoices ?? [], [queryData]);
  const debtors = useMemo(() => queryData?.debtors ?? [], [queryData]);

  const refetchData = () => {
    queryClient.invalidateQueries({ queryKey: ["invoices-page-data"] });
    queryClient.invalidateQueries({ queryKey: ["invoices-visible-workflows"] });
  };

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  const [showBulkAssignDialog, setShowBulkAssignDialog] = useState(false);
  const [showBulkStatusDialog, setShowBulkStatusDialog] = useState(false);
  const [selectedAgingBucket, setSelectedAgingBucket] = useState<string>("");
  const [selectedBulkStatus, setSelectedBulkStatus] = useState<"Open" | "Paid" | "Disputed" | "Settled" | "InPaymentPlan" | "Canceled" | "FinalInternalCollections" | "">("");
  const [syncedAcknowledged, setSyncedAcknowledged] = useState(false);
  const [skipSynced, setSkipSynced] = useState(false);

  // Invoices synced from external systems (anything not created in Recouply or uploaded via CSV)
  const { syncedSelected, manualSelected, syncedBySource } = useMemo(() => {
    const sel = invoices.filter((i) => selectedInvoices.includes(i.id));
    const isSynced = (i: Invoice) => !LOCAL_SOURCES.includes(i.integration_source || "recouply_manual");
    const synced = sel.filter(isSynced);
    const bySource: Record<string, number> = {};
    synced.forEach((i) => {
      const s = i.integration_source as string;
      bySource[s] = (bySource[s] || 0) + 1;
    });
    return { syncedSelected: synced, manualSelected: sel.filter((i) => !isSynced(i)), syncedBySource: bySource };
  }, [invoices, selectedInvoices]);


  useEffect(() => {
    localStorage.setItem("invoiceStatusFilter", statusFilter);
  }, [statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, ageBucketFilter, debtorFilter, sourceFilter, currencyFilter, scheduledFilter, includeClosed]);

  const getDaysPastDue = (dueDate: string): number => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getAgeBucket = (daysPastDue: number): string => {
    if (daysPastDue === 0) return "current";
    if (daysPastDue <= 30) return "0-30";
    if (daysPastDue <= 60) return "31-60";
    if (daysPastDue <= 90) return "61-90";
    if (daysPastDue <= 120) return "91-120";
    return "121+";
  };

  const handleRemoveFromWorkflow = async (invoiceId: string, _workflowId: string) => {
    try {
      const { error } = await supabase
        .from("ai_workflows")
        .update({ is_active: false })
        .eq("invoice_id", invoiceId)
        .eq("is_active", true);

      if (error) throw error;

      toast.success("Invoice removed from workflow");
      refetchData();
    } catch (_error: any) {
      toast.error("Failed to remove from workflow");
    }
  };

  const handleBulkAssign = async () => {
    if (!selectedAgingBucket) {
      toast.error("Please select an aging bucket");
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('bulk-assign-workflows', {
        body: {
          invoice_ids: selectedInvoices,
          action: 'assign',
          aging_bucket: selectedAgingBucket,
        },
      });

      if (error) throw error;

      // Check if it's a user-friendly error from the edge function
      if (data?.error && data?.user_friendly) {
        toast.error(data.error, {
          duration: 6000,
          action: {
            label: "Set up workflows",
            onClick: () => navigate("/settings/ai-workflows"),
          },
        });
        return;
      }

      if (data?.error) throw new Error(data.error);

      toast.success(data.message || "Invoices assigned to workflow");
      setSelectedInvoices([]);
      setShowBulkAssignDialog(false);
      setSelectedAgingBucket("");
      refetchData();
    } catch (error: any) {
      console.error('Bulk assign error:', error);
      toast.error(error.message || "Failed to assign invoices to workflow");
    }
  };

  const handleBulkUnassign = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('bulk-assign-workflows', {
        body: {
          invoice_ids: selectedInvoices,
          action: 'unassign',
        },
      });

      if (error) throw error;

      toast.success(data.message || "Invoices removed from workflows");
      setSelectedInvoices([]);
      refetchData();
    } catch (error: any) {
      toast.error("Failed to remove invoices from workflows");
      console.error(error);
    }
  };

  const handleBulkStatusChange = async () => {
    if (!selectedBulkStatus) {
      toast.error("Please select a status");
      return;
    }
    const targetIds = skipSynced ? manualSelected.map((i) => i.id) : selectedInvoices;
    if (targetIds.length === 0) {
      toast.error("No invoices to update");
      return;
    }

    try {
      const { error } = await supabase
        .from("invoices")
        .update({ status: selectedBulkStatus })
        .in("id", targetIds);

      if (error) throw error;

      const syncedUpdated = skipSynced ? [] : syncedSelected;
      if (syncedUpdated.length > 0) {
        toast.warning(
          `${syncedUpdated.length} synced invoice(s) were updated in Recouply only. Remember to update them in ${Object.keys(syncedBySource).map((s) => SOURCE_LABELS[s] || s).join(", ")} too.`,
          { duration: 10000 }
        );
      }
      setSyncedAcknowledged(false);
      setSkipSynced(false);
      toast.success(`Status updated to ${selectedBulkStatus} for ${targetIds.length} invoice(s)`);
      setSelectedInvoices([]);
      setShowBulkStatusDialog(false);
      setSelectedBulkStatus("");
      refetchData();
    } catch (error: any) {
      toast.error("Failed to update invoice statuses");
      console.error(error);
    }
  };

  // Memoized filtering — no extra state, no double render
  const filteredInvoices = useMemo(() => {
    let filtered = invoices;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (inv) =>
          inv.reference_id?.toLowerCase().includes(term) ||
          inv.invoice_number?.toLowerCase().includes(term) ||
          inv.debtors?.company_name?.toLowerCase().includes(term)
      );
    }

    if (statusFilter === "Draft") {
      filtered = filtered.filter((inv) => (inv as any).posting_state === "draft");
    } else if (statusFilter !== "all") {
      filtered = filtered.filter((inv) => inv.status === statusFilter);
    }

    if (ageBucketFilter !== "all") {
      filtered = filtered.filter((inv) => {
        const daysPastDue = getDaysPastDue(inv.due_date);
        const bucket = getAgeBucket(daysPastDue);
        if (ageBucketFilter === '60plus') {
          return ['61-90', '91-120', '121+'].includes(bucket);
        }
        return bucket === ageBucketFilter;
      });
    }

    if (debtorFilter !== "all") {
      filtered = filtered.filter((inv) => inv.debtor_id === debtorFilter);
    }

    if (sourceFilter !== "all") {
      filtered = filtered.filter((inv) => {
        const source = inv.integration_source || "recouply_manual";
        return source === sourceFilter;
      });
    }

    // hideInactive is handled server-side via includeClosed param

    if (currencyFilter !== "all") {
      filtered = filtered.filter((inv) => (inv.currency || "USD") === currencyFilter);
    }

    if (scheduledFilter !== "all") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filtered = filtered.filter((inv) => {
        const issueDate = new Date(inv.issue_date);
        issueDate.setHours(0, 0, 0, 0);
        if (scheduledFilter === "backlog") {
          return issueDate > today;
        }
        return issueDate <= today;
      });
    }

    return filtered;
  }, [invoices, searchTerm, statusFilter, ageBucketFilter, debtorFilter, sourceFilter, currencyFilter, scheduledFilter, includeClosed]);

  // Add computed fields for sorting
  const invoicesWithComputedFields = useMemo(() => {
    return filteredInvoices.map(inv => ({
      ...inv,
      days_past_due: getDaysPastDue(inv.due_date),
      debtor_name: inv.debtors?.company_name || '',
    }));
  }, [filteredInvoices]);

  const { sortedData: sortedInvoices, sortKey, sortDirection, handleSort } = useSorting(invoicesWithComputedFields);

  const visiblePageInvoices = useMemo(
    () => sortedInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage),
    [sortedInvoices, currentPage, itemsPerPage]
  );
  const visibleInvoiceIdsKey = useMemo(
    () => visiblePageInvoices.map((inv) => inv.id).sort().join(","),
    [visiblePageInvoices]
  );

  const { data: activeWorkflowsByInvoice = {} } = useQuery({
    queryKey: ["invoices-visible-workflows", visibleInvoiceIdsKey],
    enabled: visiblePageInvoices.length > 0,
    queryFn: async () => {
      const ids = visiblePageInvoices.map((inv) => inv.id);
      const { data, error } = await supabase
        .from("ai_workflows")
        .select("id, invoice_id, is_active")
        .in("invoice_id", ids)
        .eq("is_active", true);
      if (error || !data) return {} as Record<string, { id: string; is_active: boolean }>;
      const map: Record<string, { id: string; is_active: boolean }> = {};
      for (const wf of data) {
        if (wf.invoice_id && !map[wf.invoice_id]) {
          map[wf.invoice_id] = { id: wf.id, is_active: wf.is_active };
        }
      }
      return map;
    },
    staleTime: 2 * 60 * 1000,
  });


  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="page-header-title">Invoices</h1>
              <SetupRequiredBadge show={!onboardingStatus.hasInvoices} label="Upload invoices to complete setup" />
            </div>
            <p className="page-header-subtitle">Track and manage outstanding invoices</p>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-initial"
              onClick={async () => {
                try {
                  const { exportInvoicesAsCSV } = await import("@/lib/invoiceExport");
                  await exportInvoicesAsCSV();
                  toast.success("Invoices exported successfully");
                } catch (err: any) {
                  toast.error(err.message || "Export failed");
                }
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button className="flex-1 sm:flex-initial" size="sm" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Invoice
            </Button>
            <CreateInvoiceModal
              open={isCreateOpen}
              onOpenChange={setIsCreateOpen}
              availableDebtors={debtors}
              onInvoiceCreated={refetchData}
            />
          </div>
        </div>

        {/* AI Insights Card - On Top */}
        <AIInsightsCard scope="invoices" compact className="mb-4" />

        {/* Main Invoices Table */}
        <Card className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-4">
                {/* Search and Filters Row */}
                <div className="flex flex-col 2xl:flex-row gap-3">
                  <div className="flex-1 min-w-[240px] relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by reference ID, invoice #, or account..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="Draft">Draft</SelectItem>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="PartiallyPaid">Partially Paid</SelectItem>
                        <SelectItem value="Disputed">Disputed</SelectItem>
                        <SelectItem value="Settled">Settled</SelectItem>
                        <SelectItem value="InPaymentPlan">In Payment Plan</SelectItem>
                        <SelectItem value="Canceled">Canceled</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={ageBucketFilter} onValueChange={setAgeBucketFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Age" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Ages</SelectItem>
                        <SelectItem value="current">Current</SelectItem>
                        <SelectItem value="0-30">0-30 Days</SelectItem>
                        <SelectItem value="31-60">31-60 Days</SelectItem>
                        <SelectItem value="60plus">60+ Days</SelectItem>
                        <SelectItem value="61-90">61-90 Days</SelectItem>
                        <SelectItem value="91-120">91-120 Days</SelectItem>
                        <SelectItem value="121+">121+ Days</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={debtorFilter} onValueChange={setDebtorFilter}>
                      <SelectTrigger className="w-[160px]">
                        <SelectValue placeholder="Account" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Accounts</SelectItem>
                        {debtors.map((debtor) => (
                          <SelectItem key={debtor.id} value={debtor.id}>
                            {debtor.company_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={sourceFilter} onValueChange={setSourceFilter}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue placeholder="Source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Sources</SelectItem>
                        <SelectItem value="recouply_manual">📝 Recouply</SelectItem>
                        <SelectItem value="csv_upload">📊 CSV Import</SelectItem>
                        <SelectItem value="stripe">🔗 Stripe</SelectItem>
                        <SelectItem value="quickbooks">🔗 QuickBooks</SelectItem>
                        <SelectItem value="xero">🔗 Xero</SelectItem>
                        <SelectItem value="ai_ingestion">🤖 Smart Ingestion</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Currencies</SelectItem>
                        {Array.from(new Set(invoices.map(inv => inv.currency || "USD"))).sort().map(c => (
                          <SelectItem key={c} value={c}>{c === "USD" ? "USD – US Dollar" : c === "EUR" ? "EUR – Euro" : c === "GBP" ? "GBP – Pound" : c === "CAD" ? "CAD – Canadian" : c === "AUD" ? "AUD – Australian" : c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={scheduledFilter} onValueChange={setScheduledFilter}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Scheduled" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Dates</SelectItem>
                        <SelectItem value="current">Current</SelectItem>
                        <SelectItem value="backlog">Backlog</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              {/* Bulk Actions */}
              {selectedInvoices.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
                  <span className="text-sm text-muted-foreground py-2">
                    {selectedInvoices.length} selected
                  </span>
                  {syncedSelected.length > 0 && (
                    <Badge variant="outline" className="self-center border-warning/40 text-warning gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      {syncedSelected.length} synced from {Object.keys(syncedBySource).map((s) => SOURCE_LABELS[s] || s).join(", ")}
                    </Badge>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowBulkStatusDialog(true)}
                  >
                    <ListChecks className="h-4 w-4 mr-2" />
                    Change Status
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowBulkAssignDialog(true)}
                  >
                    Assign to Workflow
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleBulkUnassign}
                  >
                    Remove from Workflow
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedInvoices([])}
                  >
                    Clear
                  </Button>
                </div>
              )}
            </CardHeader>
          <CardContent>
            {filteredInvoices.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {invoices.length === 0
                    ? "No invoices yet. Create your first invoice to get started."
                    : "No invoices match your filters."}
                </p>
              </div>
            ) : (
              <>
              {/* Mobile card list */}
              <div className="lg:hidden space-y-3">
                {sortedInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((invoice) => {
                  const daysPastDue = invoice.days_past_due;
                  return (
                    <div
                      key={invoice.id}
                      className="rounded-lg border p-3 space-y-2 active:bg-muted/50"
                      onClick={() => navigate(`/invoices/${invoice.id}`)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium truncate">{invoice.invoice_number}</p>
                          <p className="text-sm text-muted-foreground truncate">{invoice.debtors?.company_name}</p>
                        </div>
                        <p className="font-semibold tabular-nums whitespace-nowrap">
                          {getCurrencySymbol(invoice.currency || "USD")}{invoice.amount.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {invoice.status}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            daysPastDue === 0
                              ? "bg-green-100 text-green-800"
                              : daysPastDue <= 30
                              ? "bg-yellow-100 text-yellow-800"
                              : daysPastDue <= 60
                              ? "bg-orange-100 text-orange-800"
                              : daysPastDue <= 90
                              ? "bg-red-100 text-red-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {daysPastDue === 0 ? "Current" : `${daysPastDue} days`}
                        </span>
                        <span className="text-xs text-muted-foreground ml-auto tabular-nums">
                          {new Date(invoice.issue_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden lg:block overflow-x-auto">
              <Table>

                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={sortedInvoices.length > 0 && selectedInvoices.length === sortedInvoices.length}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedInvoices(sortedInvoices.map(inv => inv.id));
                          } else {
                            setSelectedInvoices([]);
                          }
                        }}
                      />
                    </TableHead>
                    <SortableTableHead
                      sortKey="reference_id"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-32 font-semibold"
                    >
                      Recouply ID
                    </SortableTableHead>
                    <SortableTableHead
                      sortKey="invoice_number"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-32 font-semibold"
                    >
                      Invoice #
                    </SortableTableHead>
                    <SortableTableHead
                      sortKey="debtor_name"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="min-w-[150px] font-semibold"
                    >
                      Account
                    </SortableTableHead>
                    <SortableTableHead
                      sortKey="amount"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-28 text-right font-semibold"
                    >
                      Amount
                    </SortableTableHead>
                    <SortableTableHead
                      sortKey="issue_date"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-28 font-semibold"
                    >
                      Invoice Date
                    </SortableTableHead>
                    <TableHead className="w-28 font-semibold">Payment Terms</TableHead>
                    <SortableTableHead
                      sortKey="days_past_due"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-32 font-semibold"
                    >
                      Days Past Due
                    </SortableTableHead>
                    <SortableTableHead
                      sortKey="status"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-28 font-semibold"
                    >
                      Status
                    </SortableTableHead>
                    <TableHead className="w-32 font-semibold">AI Workflow</TableHead>
                    <TableHead className="w-24 font-semibold">Source</TableHead>
                    <SortableTableHead
                      sortKey="last_contact_date"
                      currentSortKey={sortKey}
                      currentSortDirection={sortDirection}
                      onSort={handleSort}
                      className="w-28 font-semibold"
                    >
                      Last Contact
                    </SortableTableHead>
                    <TableHead className="w-20 font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visiblePageInvoices.map((invoice) => {
                    const daysPastDue = invoice.days_past_due;
                    const ageBucket = getAgeBucket(daysPastDue);
                    const activeWorkflow =
                      activeWorkflowsByInvoice[invoice.id] ??
                      invoice.ai_workflows?.find(w => w.is_active);
                    
                    return (
                      <TableRow 
                        key={invoice.id}
                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => navigate(`/invoices/${invoice.id}`)}
                      >
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedInvoices.includes(invoice.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedInvoices([...selectedInvoices, invoice.id]);
                              } else {
                                setSelectedInvoices(selectedInvoices.filter(id => id !== invoice.id));
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{invoice.reference_id}</TableCell>
                        <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{invoice.debtors?.company_name}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {getCurrencySymbol(invoice.currency || "USD")}{invoice.amount.toLocaleString()}
                          {(invoice.currency && invoice.currency !== "USD") && (
                            <Badge variant="outline" className="ml-1 text-[10px] px-1 py-0">{invoice.currency}</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-sm tabular-nums">{new Date(invoice.issue_date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span className="text-sm px-2 py-1 bg-muted/50 rounded">
                            {invoice.payment_terms || "—"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              daysPastDue === 0
                                ? "bg-green-100 text-green-800"
                                : daysPastDue <= 30
                                ? "bg-yellow-100 text-yellow-800"
                                : daysPastDue <= 60
                                ? "bg-orange-100 text-orange-800"
                                : daysPastDue <= 90
                                ? "bg-red-100 text-red-800"
                                : daysPastDue <= 120
                                ? "bg-purple-100 text-purple-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {daysPastDue === 0 ? "Current" : `${daysPastDue} days`}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              invoice.status
                            )}`}
                          >
                            {invoice.status}
                          </span>
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          {activeWorkflow ? (
                            <div className="flex items-center gap-2">
                              {(() => {
                                const persona = getPersonaByDaysPastDue(daysPastDue);
                                return persona ? (
                                  <PersonaAvatar persona={persona} size="sm" showName />
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                    {ageBucket}
                                  </span>
                                );
                              })()}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveFromWorkflow(invoice.id, activeWorkflow.id)}
                                className="h-6 w-6 p-0"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <IntegrationSourceBadge 
                            source={invoice.integration_source} 
                            hasOverrides={invoice.has_local_overrides || false}
                            size="xs"
                          />
                        </TableCell>
                        <TableCell className="text-sm tabular-nums">
                          {invoice.last_contact_date
                            ? new Date(invoice.last_contact_date).toLocaleDateString()
                            : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          <ApplyPaymentButton
                            invoiceId={invoice.id}
                            invoiceNumber={invoice.invoice_number}
                            debtorId={invoice.debtor_id}
                            amount={invoice.amount}
                            amountOutstanding={invoice.amount_outstanding}
                            currency={invoice.currency || "USD"}
                            status={invoice.status}
                            integrationSource={invoice.integration_source}
                            onSuccess={refetchData}
                            compact
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              </div>
              </>
            )}

            
            {/* Pagination */}
            {sortedInvoices.length > itemsPerPage && (
              <div className="flex items-center justify-between pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedInvoices.length)} of {sortedInvoices.length} invoices
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-2">
                    Page {currentPage} of {Math.ceil(sortedInvoices.length / itemsPerPage)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(Math.ceil(sortedInvoices.length / itemsPerPage), p + 1))}
                    disabled={currentPage >= Math.ceil(sortedInvoices.length / itemsPerPage)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
          </Card>

        {/* Bulk Status Change Dialog */}
        <Dialog open={showBulkStatusDialog} onOpenChange={(o) => { setShowBulkStatusDialog(o); if (!o) { setSyncedAcknowledged(false); setSkipSynced(false); } }}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Change Invoice Status</DialogTitle>
              <DialogDescription>
                Update the status for {selectedInvoices.length} selected invoice(s).
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>New Status</Label>
                <Select
                  value={selectedBulkStatus}
                  onValueChange={(value: typeof selectedBulkStatus) => setSelectedBulkStatus(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="PartiallyPaid">Partially Paid</SelectItem>
                    <SelectItem value="Disputed">Disputed</SelectItem>
                    <SelectItem value="Settled">Settled</SelectItem>
                    <SelectItem value="Canceled">Canceled</SelectItem>
                    <SelectItem value="FinalInternalCollections">Final - Internal Collections</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {syncedSelected.length > 0 && (
                <div className="rounded-md border border-warning/40 bg-warning/10 p-3 space-y-3">
                  <div className="flex gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning mt-0.5 shrink-0" />
                    <div className="text-sm space-y-1">
                      <p className="font-medium">
                        {syncedSelected.length} of {selectedInvoices.length} invoice(s) are synced from a connected system
                      </p>
                      <p className="text-muted-foreground">
                        Changing the status here updates Recouply only. You must also settle, void or update these invoices in the source system, or the next sync may overwrite your change.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(syncedBySource).map(([src, count]) => (
                      <Badge key={src} variant="outline" className="capitalize">
                        {SOURCE_LABELS[src] || src}: {count}
                      </Badge>
                    ))}
                  </div>
                  {manualSelected.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Checkbox id="skip-synced" checked={skipSynced} onCheckedChange={(c) => setSkipSynced(c === true)} />
                      <Label htmlFor="skip-synced" className="text-sm font-normal leading-snug">
                        Only update the {manualSelected.length} invoice(s) managed in Recouply. Leave synced invoices unchanged.
                      </Label>
                    </div>
                  )}
                  {!skipSynced && (
                    <div className="flex items-start gap-2">
                      <Checkbox id="ack-synced" checked={syncedAcknowledged} onCheckedChange={(c) => setSyncedAcknowledged(c === true)} />
                      <Label htmlFor="ack-synced" className="text-sm font-normal leading-snug">
                        I understand I need to update these {syncedSelected.length} invoice(s) in {Object.keys(syncedBySource).map((s) => SOURCE_LABELS[s] || s).join(", ")} as well.
                      </Label>
                    </div>
                  )}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBulkStatusDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleBulkStatusChange}
                disabled={!selectedBulkStatus || (syncedSelected.length > 0 && !skipSynced && !syncedAcknowledged)}
              >
                Update {skipSynced ? manualSelected.length : selectedInvoices.length} Invoice(s)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Bulk Assign Workflow Dialog */}
        <Dialog open={showBulkAssignDialog} onOpenChange={setShowBulkAssignDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign to Workflow</DialogTitle>
              <DialogDescription>
                Assign {selectedInvoices.length} selected invoice(s) to an AI workflow.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Aging Bucket</Label>
                <Select
                  value={selectedAgingBucket}
                  onValueChange={setSelectedAgingBucket}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select aging bucket" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-30">0-30 Days</SelectItem>
                    <SelectItem value="31-60">31-60 Days</SelectItem>
                    <SelectItem value="61-90">61-90 Days</SelectItem>
                    <SelectItem value="91-120">91-120 Days</SelectItem>
                    <SelectItem value="121+">121+ Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBulkAssignDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleBulkAssign} disabled={!selectedAgingBucket}>
                Assign to Workflow
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Invoices;
