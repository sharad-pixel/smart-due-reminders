import { useState, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AccountsRiskOverview } from "@/components/accounts/AccountsRiskOverview";
import { riskTier, type RiskTier } from "@/lib/accounts/portfolioRisk";
import { summarizeAccountInvoices, type AccountBalanceInvoice } from "@/lib/accounts/accountInvoiceBalances";
import { useAccountId } from "@/hooks/useAccountId";
import { usePageTitle } from "@/hooks/usePageTitle";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Search, Upload, Building2, User, Mail, MapPin, Clock, DollarSign, TrendingUp, FileBarChart, ExternalLink, CreditCard, LayoutGrid, List, Trash2, UserPlus, ChevronLeft, ChevronRight, Radio, Zap, Merge, Sparkles, CheckCircle2, AlertTriangle } from "lucide-react";
import { useOnboardingStatus } from "@/hooks/useOnboardingStatus";
import { SetupRequiredBadge } from "@/components/onboarding/SetupRequiredBadge";
import { EmailStatusBadge } from "@/components/alerts/EmailStatusBadge";
import { useStripeConnected } from "@/hooks/useStripeConnected";
import { ScoringModelTooltip } from "@/components/ai/ScoringModelTooltip";
import { useNavigate } from "react-router-dom";
import { SortableTableHead, useSorting } from "@/components/ui/sortable-table-head";
import { useAccountsAvgDPD, getAccountAvgDPD } from "@/hooks/useAvgDPD";

import { AIInsightsCard } from "@/components/ai/AIInsightsCard";
import { DebtorMergeDialog } from "@/components/accounts/DebtorMergeDialog";
import { calculateCreditUtilization } from "@/lib/creditLimit";
import { DebtorDuplicateDetector } from "@/components/accounts/DebtorDuplicateDetector";
import { DebtorManualMerge } from "@/components/accounts/DebtorManualMerge";
import { accountLogoDomain } from "@/lib/accounts/accountLogo";
import { accountContactWrites, fillEmptyBusinessFields, manualAccountProfile } from "@/lib/accounts/accountSetup";
import { FunctionsHttpError } from "@supabase/supabase-js";

interface Contact {
  name: string;
  title: string;
  email: string;
  phone: string;
  outreach_enabled: boolean;
}

interface DebtorContact {
  id: string;
  name: string;
  title: string | null;
  email: string | null;
  phone: string | null;
  is_primary: boolean;
  outreach_enabled: boolean;
}

interface Debtor {
  id: string;
  reference_id: string;
  name: string;
  company_name: string;
  email: string;
  phone: string | null;
  type: "B2B" | "B2C" | null;
  current_balance: number | null;
  total_open_balance: number | null;
  external_customer_id: string | null;
  crm_account_id_external: string | null;
  open_invoices_count: number | null;
  max_days_past_due: number | null;
  payment_score: number | null;
  avg_days_to_pay: number | null;
  city: string | null;
  state: string | null;
  credit_limit: number | null;
  payment_terms_default: string | null;
  created_at: string | null;
  account_outreach_enabled: boolean | null;
  outreach_frequency: string | null;
  is_archived: boolean | null;
  stripe_customer_id?: string | null;
  contacts?: DebtorContact[];
  // Email status fields
  email_status: string | null;
  last_bounce_reason: string | null;
}

const ROWS_PER_PAGE = 15;

const getCurrencySymbol = (currency: string) => {
  const symbols: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", CAD: "CA$", AUD: "A$" };
  return symbols[currency] || `${currency} `;
};

const Debtors = () => {
  usePageTitle("Accounts");
  const navigate = useNavigate();
  const onboardingStatus = useOnboardingStatus();
  const { data: accountsAvgDPD } = useAccountsAvgDPD();
  const { accountId, userId, isLoading: accountLoading } = useAccountId();
  const queryClient = useQueryClient();
  const { connected: stripeConnected } = useStripeConnected();
  const [debtors, setDebtors] = useState<Debtor[]>([]);
  const [filteredDebtors, setFilteredDebtors] = useState<Debtor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [riskTierFilter, setRiskTierFilter] = useState<RiskTier | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [outreachFilter, setOutreachFilter] = useState<string>("all");
  const [balanceFilter, setBalanceFilter] = useState<string>("with_balance");
  const [currencyFilter, setCurrencyFilter] = useState<string>("all");
  const [archivedFilter, setArchivedFilter] = useState<string>("active");
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
  const [debtorCurrencyMap, setDebtorCurrencyMap] = useState<Record<string, Set<string>>>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [customerProfile, setCustomerProfile] = useState({ employee_count: "", annual_revenue: "", additional_context: "" });
  const [viewMode, setViewMode] = useState<"card" | "table">("table");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [showDuplicateDetector, setShowDuplicateDetector] = useState(false);
  const [showMergeDialog, setShowMergeDialog] = useState(false);
  const [showManualMerge, setShowManualMerge] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([
    { name: "", title: "", email: "", phone: "", outreach_enabled: true }
  ]);
  const [formData, setFormData] = useState({
    domain: "",
    company_name: "",
    type: "" as "" | "B2B" | "B2C",
    address: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
    notes: "",
    external_customer_id: "",
    crm_account_id_external: "",
    industry: "",
  });

  useEffect(() => {
    if (!accountLoading) void fetchDebtors(false);
  }, [accountLoading, accountId, userId]);

  useEffect(() => {
    const cMap: Record<string, Set<string>> = {};
    const currencies = new Set<string>();
    for (const account of accountsAvgDPD || []) {
      cMap[account.debtor_id] = new Set(account.currencies);
      account.currencies.forEach(currency => currencies.add(currency));
    }
    setDebtorCurrencyMap(cMap);
    setAvailableCurrencies(Array.from(currencies).sort());
  }, [JSON.stringify(accountsAvgDPD)]);

  useEffect(() => {
    filterDebtors();
    setCurrentPage(1); // Reset to first page when filters change
  }, [debtors, searchTerm, typeFilter, outreachFilter, balanceFilter, currencyFilter, archivedFilter, debtorCurrencyMap, riskTierFilter]);

  const fetchDebtors = async (force = true) => {
    try {
      if (!accountId || !userId) { setDebtors([]); return; }
      const queryKey = ["accounts-list", userId, accountId];
      if (force) await queryClient.invalidateQueries({ queryKey });
      const data = await queryClient.fetchQuery({ queryKey, staleTime: 0, queryFn: async () => {
        const rows: Debtor[] = [];
        for (let offset = 0; ; offset += 500) {
          const { data, error } = await supabase
          .from("debtors")
          .select(`
            id, reference_id, name, company_name, email, phone, type, stripe_customer_id,
            current_balance, total_open_balance, external_customer_id,
            crm_account_id_external, open_invoices_count, max_days_past_due,
            payment_score, avg_days_to_pay, city, state,
            credit_limit, payment_terms_default, created_at,
            account_outreach_enabled, outreach_frequency, is_archived, email_status, last_bounce_reason
          `)
          .eq("user_id", accountId)
          .order("created_at", { ascending: false }).order("id")
          .range(offset, offset + 499);
          if (error) throw error;
          rows.push(...(data || []));
          if (!data || data.length < 500) break;
        }
        // Read current headers rather than stored account snapshots, which can be stale
        // after legacy amount-only edits or invoices with a null outstanding amount.
        const invoices: AccountBalanceInvoice[] = [];
        for (let offset = 0; ; offset += 500) {
          const { data: page, error } = await supabase.from("invoices")
            .select("debtor_id, amount, amount_outstanding, status, is_archived")
            .eq("user_id", accountId)
            .in("status", ["Open", "open", "InPaymentPlan", "inpaymentplan", "PartiallyPaid", "partiallypaid", "partially_paid"])
            .order("id").range(offset, offset + 499);
          if (error) throw error;
          invoices.push(...(page || []));
          if (!page || page.length < 500) break;
        }
        const balances = summarizeAccountInvoices(invoices);
        return rows.map(row => {
          const summary = balances.get(row.id);
          return { ...row, current_balance: summary?.balance ?? 0,
            total_open_balance: summary?.balance ?? 0, open_invoices_count: summary?.count ?? 0 };
        });
      }});
      setDebtors(data);
    } catch (_error: any) {
      toast.error("Failed to load accounts");
    } finally {
      setLoading(false);
    }
  };

  const filterDebtors = () => {
    let filtered = [...debtors];

    // Archived filter
    if (archivedFilter === "active") {
      filtered = filtered.filter((d) => !d.is_archived);
    } else if (archivedFilter === "archived") {
      filtered = filtered.filter((d) => d.is_archived === true);
    }

    // Balance filter - always applied
    if (balanceFilter === "with_balance") {
      filtered = filtered.filter((d) => (d.total_open_balance || 0) > 0);
    } else if (balanceFilter === "zero_balance") {
      filtered = filtered.filter((d) => (d.total_open_balance || 0) === 0);
    }

    if (searchTerm.trim().length > 0) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.reference_id?.toLowerCase().includes(term) ||
          d.name?.toLowerCase().includes(term) ||
          d.company_name?.toLowerCase().includes(term) ||
          d.email?.toLowerCase().includes(term) ||
          d.external_customer_id?.toLowerCase().includes(term) ||
          (d as any).recouply_customer_id?.toLowerCase().includes(term)
      );
    }

    if (riskTierFilter) {
      filtered = filtered.filter((d) => (d.total_open_balance || 0) > 0 && riskTier(d.payment_score) === riskTierFilter);
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter((d) => d.type === typeFilter);
    }

    if (outreachFilter === "enabled") {
      filtered = filtered.filter((d) => d.account_outreach_enabled === true);
    } else if (outreachFilter === "disabled") {
      filtered = filtered.filter((d) => !d.account_outreach_enabled);
    }

    if (currencyFilter !== "all") {
      filtered = filtered.filter((d) => debtorCurrencyMap[d.id]?.has(currencyFilter));
    }

    setFilteredDebtors(filtered);
  };

  // Selection helpers
  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedData.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedData.map(d => d.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleBulkOutreachToggle = async (enable: boolean) => {
    if (selectedIds.size === 0) {
      toast.error("No accounts selected");
      return;
    }

    setBulkUpdating(true);
    try {
      const { error } = await supabase
        .from("debtors")
        .update({ 
          account_outreach_enabled: enable,
          outreach_frequency: enable ? "weekly" : null,
          next_outreach_date: enable ? new Date().toISOString().split('T')[0] : null
        })
        .in("id", Array.from(selectedIds));

      if (error) throw error;

      toast.success(`${enable ? "Enabled" : "Disabled"} Account Level Outreach for ${selectedIds.size} accounts`);
      setSelectedIds(new Set());
      fetchDebtors();
    } catch (error: any) {
      toast.error(error.message || "Failed to update accounts");
    } finally {
      setBulkUpdating(false);
    }
  };

  // Sorting hook for the table
  const { sortedData, sortKey, sortDirection, handleSort } = useSorting(filteredDebtors);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);
  const pageDebtors = sortedData.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );
  const visibleIds = pageDebtors.map(d => d.id);
  const { data: visibleContacts } = useQuery({
    queryKey: ["accounts-visible-contacts", userId, accountId, visibleIds],
    enabled: Boolean(accountId && visibleIds.length),
    queryFn: async () => {
      const { data, error } = await supabase.from("debtor_contacts")
        .select("id, debtor_id, name, title, email, phone, is_primary, outreach_enabled")
        .in("debtor_id", visibleIds).order("is_primary", { ascending: false });
      if (error) throw error;
      return data;
    },
    staleTime: 60_000,
  });
  const paginatedData = useMemo(() => pageDebtors.map(d => ({ ...d, contacts: (visibleContacts || []).filter(c => c.debtor_id === d.id) })), [sortedData, currentPage, visibleContacts]);


  const addContact = () => {
    setContacts([...contacts, { name: "", title: "", email: "", phone: "", outreach_enabled: true }]);
  };

  const removeContact = (index: number) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter((_, i) => i !== index));
    }
  };

  const updateContact = (index: number, field: keyof Contact, value: string | boolean) => {
    const updated = [...contacts];
    updated[index] = { ...updated[index], [field]: value };
    setContacts(updated);
  };

  const handleFillBusinessProfile = async () => {
    const websiteDomain = accountLogoDomain(formData.domain);
    if (!websiteDomain) {
      toast.error("Enter a valid customer website domain first");
      return;
    }

    setEnriching(true);
    try {
      const { data, error } = await supabase.functions.invoke("account-setup-profile", {
        body: { domain: websiteDomain, refresh_request_id: crypto.randomUUID() },
      });
      if (error) {
        const details = error instanceof FunctionsHttpError ? await error.context.text() : error.message;
        let message = details;
        try { message = JSON.parse(details).error || details; } catch { /* Keep original failure detail. */ }
        throw new Error(message);
      }
      if (!data?.success || !data.profile) throw new Error(data?.error || "No business profile was returned");

      const business = fillEmptyBusinessFields(formData, data.profile);
      const intelligence = fillEmptyBusinessFields(customerProfile, data.profile);
      setFormData(business.values);
      setCustomerProfile(intelligence.values);
      if (data.domain) setFormData((current) => ({ ...current, domain: data.domain }));

      const filledCount = business.filledCount + intelligence.filledCount;
      if (filledCount > 0) {
        toast.success(`Filled ${filledCount} empty business ${filledCount === 1 ? "field" : "fields"}. Contacts were not changed.`);
      } else {
        toast.info("No empty business fields needed updating. Contacts were not changed.");
      }
      if (!data.website_verified) toast.warning("The website could not be read directly. Review the AI suggestions carefully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to fill business details");
    } finally {
      setEnriching(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    const websiteDomain = accountLogoDomain(formData.domain);
    if (formData.domain.trim() && !websiteDomain) {
      toast.error("Enter a valid customer website domain or leave it blank for manual entry");
      return;
    }
    
    if (!formData.type) {
      toast.error("Select the customer type or fill business details from the website");
      return;
    }

    const primaryContact = contacts[0];
    if (!primaryContact.name || !primaryContact.email) {
      toast.error("Primary contact name and email are required");
      return;
    }
    
    setCreating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Generate reference ID for the new account
      const referenceId = `RCPLY-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      
      const { data: debtor, error } = await supabase.from("debtors").insert([{
        domain: websiteDomain,
        company_name: formData.company_name,
        name: formData.company_name,
        reference_id: referenceId,
        type: formData.type as "B2B" | "B2C",
        address: formData.address || null,
        address_line1: formData.address_line1 || null,
        address_line2: formData.address_line2 || null,
        city: formData.city || null,
        state: formData.state || null,
        postal_code: formData.postal_code || null,
        country: formData.country || null,
        notes: formData.notes || null,
        external_customer_id: formData.external_customer_id || null,
        crm_account_id_external: formData.crm_account_id_external || null,
        industry: formData.industry || null,
        email: primaryContact.email,
        phone: primaryContact.phone || null,
        user_id: user.id,
      }]).select().single();

      if (error) throw error;

      // The debtor email trigger has already created the primary contact.
      // Update that row instead of inserting a second primary, which violates the unique index.
      const contactWrites = accountContactWrites(contacts, debtor.id, user.id);
      const { error: primaryContactError } = await supabase.from("debtor_contacts")
        .update(contactWrites.primaryUpdate)
        .eq("debtor_id", debtor.id)
        .eq("user_id", user.id)
        .eq("is_primary", true);
      if (primaryContactError) {
        toast.warning("Account created, but the primary contact details could not be saved. Review Contacts on the account.");
      }

      if (contactWrites.additionalInserts.length > 0) {
        const { error: additionalContactsError } = await supabase.from("debtor_contacts")
          .insert(contactWrites.additionalInserts);
        if (additionalContactsError) {
          toast.warning("Account created, but additional contacts could not be saved. Review Contacts on the account.");
        }
      }

      const profile = manualAccountProfile({ industry: formData.industry, ...customerProfile });
      if (Object.keys(profile).length) {
        const { error: profileError } = await supabase.from("debtor_ai_context").upsert({
          debtor_id: debtor.id, user_id: user.id, ...profile,
        }, { onConflict: "debtor_id" });
        if (profileError) toast.warning("Account created, but the customer profile could not be saved. Review Customer Intelligence Data on the account.");
      }

      toast.success("Account created successfully");
      setIsCreateOpen(false);
      setFormData({
        domain: "",
        company_name: "",
        type: "",
        address: "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "",
        notes: "",
        external_customer_id: "",
        crm_account_id_external: "",
        industry: "",
      });
      setCustomerProfile({ employee_count: "", annual_revenue: "", additional_context: "" });
      setContacts([{ name: "", title: "", email: "", phone: "", outreach_enabled: true }]);
      // New accounts have no open balance, so reveal them instead of leaving the default filter hiding them.
      setBalanceFilter("all");
      fetchDebtors();
    } catch (error: any) {
      toast.error(error.message || "Failed to create account");
    } finally {
      setCreating(false);
    }
  };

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
              <h1 className="page-header-title">Accounts</h1>
              <SetupRequiredBadge show={!onboardingStatus.hasAccounts} label="Add accounts to complete setup" />
            </div>
            <p className="page-header-subtitle">
              Manage your customer accounts • <span className="font-medium">{debtors.length} total accounts</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {stripeConnected && (
              <Button
                variant="outline"
                onClick={async () => {
                  const t = toast.loading("Syncing customers from Stripe…");
                  try {
                    const { data, error } = await supabase.functions.invoke("sync-stripe-customers");
                    if (error) throw error;
                    const d: any = data || {};
                    if (d.error) throw new Error(d.error);
                    toast.success(
                      `Stripe sync complete • ${d.created ?? 0} created, ${d.linked ?? 0} linked, ${d.skipped ?? 0} already linked (scanned ${d.scanned ?? 0})`,
                      { id: t },
                    );
                    fetchDebtors();
                  } catch (e: any) {
                    toast.error(e?.message || "Stripe customer sync failed", { id: t });
                  }
                }}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Sync Stripe customers
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/data-center')}>
              <Upload className="h-4 w-4 mr-2" />
              Data Center
            </Button>
            <Dialog open={isCreateOpen} onOpenChange={(open) => { if (!creating && !enriching) setIsCreateOpen(open); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Account
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Account</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <fieldset disabled={creating || enriching} className="space-y-4 min-w-0">
                  <div className="space-y-2">
                    <Label htmlFor="customer-domain">Customer Website (optional)</Label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input id="customer-domain" placeholder="e.g. prolim.com" value={formData.domain}
                        onChange={(e) => setFormData({ ...formData, domain: e.target.value })} />
                      <Button type="button" variant="outline" className="shrink-0" onClick={handleFillBusinessProfile}
                        disabled={creating || enriching || !formData.domain.trim()}>
                        <Sparkles className="h-4 w-4 mr-2" />
                        {enriching ? "Reading website…" : "Fill business details · 1 credit"}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      AI fills empty business fields only. Contacts and billing/CRM IDs are never changed. Review suggestions before saving.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="company_name">Company Name *</Label>
                      <Input
                        id="company_name"
                        value={formData.company_name}
                        onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Type *</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value: "B2B" | "B2C") =>
                          setFormData({ ...formData, type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="B2B">B2B</SelectItem>
                          <SelectItem value="B2C">B2C</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Contacts Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-semibold">Contacts</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addContact}>
                        <UserPlus className="h-4 w-4 mr-1" />
                        Add Contact
                      </Button>
                    </div>
                    
                    {contacts.map((contact, index) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                              {index === 0 ? "Primary Contact" : `Contact ${index + 1}`}
                            </span>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                <Label htmlFor={`outreach-${index}`} className="text-sm">Outreach</Label>
                                <Switch
                                  id={`outreach-${index}`}
                                  checked={contact.outreach_enabled}
                                  onCheckedChange={(checked) => updateContact(index, "outreach_enabled", checked)}
                                />
                              </div>
                              {index > 0 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeContact(index)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label htmlFor={`contact-name-${index}`} className="text-xs">
                                Name {index === 0 && "*"}
                              </Label>
                              <Input
                                id={`contact-name-${index}`}
                                value={contact.name}
                                onChange={(e) => updateContact(index, "name", e.target.value)}
                                placeholder="Full name"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`contact-title-${index}`} className="text-xs">Title</Label>
                              <Input
                                id={`contact-title-${index}`}
                                value={contact.title}
                                onChange={(e) => updateContact(index, "title", e.target.value)}
                                placeholder="e.g., CFO, AP Manager"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`contact-email-${index}`} className="text-xs">
                                Email {index === 0 && "*"}
                              </Label>
                              <Input
                                id={`contact-email-${index}`}
                                type="email"
                                value={contact.email}
                                onChange={(e) => updateContact(index, "email", e.target.value)}
                                placeholder="email@company.com"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label htmlFor={`contact-phone-${index}`} className="text-xs">Phone</Label>
                              <Input
                                id={`contact-phone-${index}`}
                                type="tel"
                                value={contact.phone}
                                onChange={(e) => updateContact(index, "phone", e.target.value)}
                                placeholder="(555) 123-4567"
                              />
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address_line1">Address Line 1</Label>
                    <Input
                      id="address_line1"
                      value={formData.address_line1}
                      onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                      placeholder="Street address"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="address_line2">Address Line 2</Label>
                      <Input
                        id="address_line2"
                        value={formData.address_line2}
                        onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                        placeholder="Apt, Suite, etc."
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="postal_code">Postal Code</Label>
                      <Input
                        id="postal_code"
                        value={formData.postal_code}
                        onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="external_customer_id">Account ID (Billing System)</Label>
                      <Input
                        id="external_customer_id"
                        value={formData.external_customer_id}
                        onChange={(e) => setFormData({ ...formData, external_customer_id: e.target.value })}
                        placeholder="e.g., QB_123456"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="crm_account_id_external">CRM ID</Label>
                      <Input
                        id="crm_account_id_external"
                        value={formData.crm_account_id_external}
                        onChange={(e) => setFormData({ ...formData, crm_account_id_external: e.target.value })}
                        placeholder="e.g., SF_001234"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        value={formData.industry}
                        onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                        placeholder="e.g., Technology"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-3 border-t border-border pt-4">
                    <Label className="text-base font-semibold">Customer Profile</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="customer-employees">Employees</Label>
                        <Select value={customerProfile.employee_count || "unset"} onValueChange={(value) => setCustomerProfile({ ...customerProfile, employee_count: value === "unset" ? "" : value })}>
                          <SelectTrigger id="customer-employees"><SelectValue /></SelectTrigger>
                          <SelectContent>{["unset", "1-10", "11-50", "51-200", "201-1000", "1001+"].map(value => <SelectItem key={value} value={value}>{value === "unset" ? "Not specified" : value}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="customer-revenue">Annual Revenue</Label>
                        <Select value={customerProfile.annual_revenue || "unset"} onValueChange={(value) => setCustomerProfile({ ...customerProfile, annual_revenue: value === "unset" ? "" : value })}>
                          <SelectTrigger id="customer-revenue"><SelectValue /></SelectTrigger>
                          <SelectContent>{["unset", "<100K", "100K-500K", "500K-1M", "1M-10M", "10M-50M", "50M+"].map(value => <SelectItem key={value} value={value}>{value === "unset" ? "Not specified" : value}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-profile-summary">Business Profile</Label>
                      <Textarea id="customer-profile-summary" rows={3} value={customerProfile.additional_context}
                        onChange={(e) => setCustomerProfile({ ...customerProfile, additional_context: e.target.value })} />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={creating || enriching}>{creating ? "Setting up account…" : "Create Account"}</Button>
                  </div>
                  </fieldset>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <AccountsRiskOverview accounts={debtors} activeTier={riskTierFilter} onTierSelect={setRiskTierFilter} />

        <AIInsightsCard scope="accounts" compact className="mb-4" />

        {/* Prominent search bar above filters */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by RAID, name, company, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-12 text-base rounded-lg border-2 border-border focus:border-primary"
          />
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full md:w-[140px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="B2B">B2B</SelectItem>
                    <SelectItem value="B2C">B2C</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={outreachFilter} onValueChange={setOutreachFilter}>
                  <SelectTrigger className="w-full md:w-[200px]">
                    <SelectValue placeholder="Account Outreach" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Outreach Settings</SelectItem>
                    <SelectItem value="enabled">
                      <div className="flex items-center gap-2">
                        <Radio className="h-3 w-3 text-green-500" />
                        Account Outreach ON
                      </div>
                    </SelectItem>
                    <SelectItem value="disabled">
                      <div className="flex items-center gap-2">
                        <Radio className="h-3 w-3 text-muted-foreground" />
                        Account Outreach OFF
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Select value={archivedFilter} onValueChange={setArchivedFilter}>
                  <SelectTrigger className="w-full md:w-[160px]">
                    <SelectValue placeholder="Account status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active Accounts</SelectItem>
                    <SelectItem value="archived">Archived Accounts</SelectItem>
                    <SelectItem value="all">All Accounts</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={balanceFilter} onValueChange={setBalanceFilter}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Balance filter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="with_balance">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-3 w-3 text-primary" />
                        With Open Balance
                      </div>
                    </SelectItem>
                    <SelectItem value="zero_balance">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-3 w-3 text-muted-foreground" />
                        Zero Balance
                      </div>
                    </SelectItem>
                    <SelectItem value="all">All Accounts</SelectItem>
                  </SelectContent>
                </Select>
                {availableCurrencies.length > 1 && (
                  <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
                    <SelectTrigger className="w-full md:w-[130px]">
                      <SelectValue placeholder="Currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Currencies</SelectItem>
                      {availableCurrencies.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <div className="flex border rounded-lg overflow-hidden">
                  <Button
                    variant={viewMode === "card" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("card")}
                    className="rounded-none"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "table" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("table")}
                    className="rounded-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDuplicateDetector(true)}
                  className="gap-2"
                >
                  <Sparkles className="h-4 w-4" />
                  Find Duplicates
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowManualMerge(true)}
                  className="gap-2"
                >
                  <Merge className="h-4 w-4" />
                  Merge by Name/Email
                </Button>
              </div>
              
              {/* Bulk Actions Bar */}
              {selectedIds.size > 0 && (
                <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                  <span className="text-sm font-medium">
                    {selectedIds.size} account{selectedIds.size > 1 ? 's' : ''} selected
                  </span>
                  <div className="flex gap-2 ml-auto">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBulkOutreachToggle(true)}
                      disabled={bulkUpdating}
                      className="gap-2"
                    >
                      <Zap className="h-4 w-4 text-green-500" />
                      Enable Account Outreach
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBulkOutreachToggle(false)}
                      disabled={bulkUpdating}
                      className="gap-2"
                    >
                      <Radio className="h-4 w-4 text-muted-foreground" />
                      Disable Account Outreach
                    </Button>
                    {selectedIds.size >= 2 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowMergeDialog(true)}
                        className="gap-2"
                      >
                        <Merge className="h-4 w-4" />
                        Merge Selected ({selectedIds.size})
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedIds(new Set())}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {filteredDebtors.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <p className="text-muted-foreground">
                  {debtors.length === 0
                    ? "No accounts yet. Get started by bringing accounts into Recouply."
                    : "No accounts match your search criteria."}
                </p>
                {debtors.length === 0 && (
                  <div className="max-w-2xl mx-auto text-left border rounded-lg p-4 bg-muted/30">
                    <p className="text-sm font-medium mb-2">Setup options — bring accounts in via:</p>
                    <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
                      <li><span className="font-medium text-foreground">Stripe</span> — auto-sync customers from your Stripe account (Settings → Integrations).</li>
                      <li><span className="font-medium text-foreground">QuickBooks</span> — import customers and balances via OAuth (Settings → Integrations).</li>
                      <li><span className="font-medium text-foreground">Data Center uploads</span> — upload CSV/Excel files with account, invoice, and payment data.</li>
                      <li><span className="font-medium text-foreground">Google Sheets ingestion</span> — connect a live Sheet as a bidirectional source of truth.</li>
                      <li><span className="font-medium text-foreground">Manual entry</span> — click "New Account" above to add one account at a time.</li>
                    </ul>
                  </div>
                )}
              </div>

            ) : viewMode === "card" ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {paginatedData.map((debtor) => (
                  <div
                    key={debtor.id}
                    className={`group border rounded-lg p-4 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer bg-card relative ${
                      selectedIds.has(debtor.id) ? 'border-primary ring-2 ring-primary/20' : ''
                    }`}
                  >
                    {/* Selection Checkbox */}
                    <div 
                      className="absolute top-3 right-3 z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(debtor.id);
                      }}
                    >
                      <Checkbox
                        checked={selectedIds.has(debtor.id)}
                        onCheckedChange={() => toggleSelect(debtor.id)}
                      />
                    </div>
                    
                    <div onClick={() => navigate(`/debtors/${debtor.id}`)}>
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3 pr-8">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            debtor.type === "B2B" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                          }`}>
                            {debtor.type === "B2B" ? <Building2 className="h-5 w-5" /> : <User className="h-5 w-5" />}
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                              {debtor.company_name || debtor.name}
                            </h3>
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-xs text-muted-foreground font-mono">{debtor.reference_id}</p>
                              {debtor.account_outreach_enabled && (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 bg-green-50 text-green-700 border-green-200">
                                  <Zap className="h-2.5 w-2.5 mr-0.5" />
                                  AI Outreach
                                </Badge>
                              )}
                              {debtor.stripe_customer_id ? (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 h-4 bg-emerald-50 text-emerald-700 border-emerald-200"
                                  title={`Linked to Stripe customer ${debtor.stripe_customer_id}`}
                                >
                                  <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" />
                                  Stripe: Linked
                                </Badge>
                              ) : stripeConnected ? (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 h-4 bg-amber-50 text-amber-700 border-amber-200 cursor-pointer hover:bg-amber-100"
                                  title="Not linked to a Stripe customer — click to link"
                                  onClick={(e) => { e.stopPropagation(); navigate(`/debtors/${debtor.id}`); }}
                                >
                                  <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                                  Stripe: Not linked
                                </Badge>
                              ) : null}
                            </div>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          debtor.type === "B2B" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                        }`}>
                          {debtor.type || "N/A"}
                        </span>
                      </div>

                    {/* Contacts */}
                    <div className="space-y-2 mb-3">
                      <p className="text-xs font-medium text-muted-foreground">Contacts</p>
                      <div className="space-y-1.5">
                        {debtor.contacts && debtor.contacts.length > 0 ? (
                          debtor.contacts.slice(0, 3).map((contact) => (
                            <div key={contact.id} className="flex items-center gap-2 text-sm bg-muted/30 rounded px-2 py-1">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                contact.is_primary ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                              }`}>
                                <User className="h-3 w-3" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1">
                                  <span className="font-medium truncate">{contact.name}</span>
                                  {contact.is_primary && (
                                    <span className="text-[10px] bg-primary/10 text-primary px-1 rounded">Primary</span>
                                  )}
                                </div>
                                {contact.email && (
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Mail className="h-2.5 w-2.5" />
                                    <span className="truncate">{contact.email}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{debtor.email}</span>
                          </div>
                        )}
                      </div>
                      {(debtor.city || debtor.state) && (
                        <div className="flex items-center gap-2 text-muted-foreground text-sm pt-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span>{[debtor.city, debtor.state].filter(Boolean).join(", ")}</span>
                        </div>
                      )}
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="bg-muted/50 rounded-md p-2">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-0.5">
                          <DollarSign className="h-3 w-3" />
                          <span>Balance</span>
                        </div>
                        <p className="font-semibold text-sm tabular-nums">
                          {currencyFilter !== "all" ? getCurrencySymbol(currencyFilter) : "$"}{(debtor.total_open_balance ?? debtor.current_balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="bg-muted/50 rounded-md p-2">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-0.5">
                          <FileBarChart className="h-3 w-3" />
                          <span>Open Invoices</span>
                        </div>
                        <p className="font-semibold text-sm tabular-nums">
                          {debtor.open_invoices_count || 0}
                        </p>
                      </div>
                      <div className="bg-muted/50 rounded-md p-2">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-0.5">
                          <Clock className="h-3 w-3" />
                          <span>Avg DPD</span>
                        </div>
                        {(() => {
                          const calculatedDpd = getAccountAvgDPD(accountsAvgDPD, debtor.id);
                          const displayDpd = calculatedDpd ?? debtor.avg_days_to_pay;
                          return (
                            <p className={`font-semibold text-sm tabular-nums ${
                              (displayDpd || 0) > 60 ? "text-destructive" :
                              (displayDpd || 0) > 30 ? "text-orange-500" : "text-foreground"
                            }`}>
                              {displayDpd !== null && displayDpd !== undefined && displayDpd > 0 
                                ? `${Math.round(displayDpd)} days` 
                                : "—"}
                            </p>
                          );
                        })()}
                      </div>
                      <div className="bg-muted/50 rounded-md p-2">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-0.5">
                          <TrendingUp className="h-3 w-3" />
                          <span>Risk Score</span>
                        </div>
                        {/* Risk Score: Higher = Riskier (inverted colors) */}
                        <p className={`font-semibold text-sm tabular-nums ${
                          (debtor.payment_score || 50) <= 30 ? "text-green-600" :
                          (debtor.payment_score || 50) <= 55 ? "text-yellow-600" :
                          (debtor.payment_score || 50) <= 75 ? "text-orange-500" : "text-destructive"
                        }`}>
                          {debtor.payment_score ?? "—"}/100
                        </p>
                      </div>
                    </div>

                    {/* Footer with IDs and Terms */}
                    <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-3">
                        {debtor.external_customer_id && (
                          <div className="flex items-center gap-1" title="Billing System ID">
                            <ExternalLink className="h-3 w-3" />
                            <span className="font-mono">{debtor.external_customer_id}</span>
                          </div>
                        )}
                        {debtor.payment_terms_default && (
                          <div className="flex items-center gap-1" title="Payment Terms">
                            <CreditCard className="h-3 w-3" />
                            <span>{debtor.payment_terms_default}</span>
                          </div>
                        )}
                      </div>
                      {debtor.avg_days_to_pay && (
                        <span title="Avg Days to Pay">~{Math.round(debtor.avg_days_to_pay)}d avg</span>
                      )}
                    </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox
                          checked={paginatedData.length > 0 && selectedIds.size === paginatedData.length}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <SortableTableHead
                        sortKey="company_name"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                      >
                        Account
                      </SortableTableHead>
                      <TableHead>Contacts</TableHead>
                      <TableHead className="text-center">Outreach</TableHead>
                      <SortableTableHead
                        sortKey="type"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                      >
                        Type
                      </SortableTableHead>
                      <SortableTableHead
                        sortKey="total_open_balance"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        className="text-right"
                      >
                        Balance
                      </SortableTableHead>
                      <SortableTableHead
                        sortKey="credit_limit"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        className="text-right"
                      >
                        Credit Limit
                      </SortableTableHead>
                      <SortableTableHead
                        sortKey="open_invoices_count"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        className="text-center"
                      >
                        Invoices
                      </SortableTableHead>
                      <SortableTableHead
                        sortKey="avg_days_to_pay"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        className="text-center"
                      >
                        Avg DPD
                      </SortableTableHead>
                      <SortableTableHead
                        sortKey="payment_score"
                        currentSortKey={sortKey}
                        currentSortDirection={sortDirection}
                        onSort={handleSort}
                        className="text-center"
                      >
                        <div className="flex items-center justify-center gap-1">
                          Risk Score
                          <ScoringModelTooltip />
                        </div>
                      </SortableTableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.map((debtor) => (
                      <TableRow
                        key={debtor.id}
                        className={`cursor-pointer hover:bg-muted/50 ${selectedIds.has(debtor.id) ? 'bg-primary/5' : ''}`}
                      >
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedIds.has(debtor.id)}
                            onCheckedChange={() => toggleSelect(debtor.id)}
                          />
                        </TableCell>
                        <TableCell onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              debtor.type === "B2B" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                            }`}>
                              {debtor.type === "B2B" ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate">{debtor.company_name}</p>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="text-xs text-muted-foreground font-mono">{debtor.reference_id}</p>
                                {debtor.stripe_customer_id ? (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-1.5 py-0 h-4 bg-emerald-50 text-emerald-700 border-emerald-200"
                                    title={`Linked to Stripe customer ${debtor.stripe_customer_id}`}
                                  >
                                    <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" />
                                    Stripe: Linked
                                  </Badge>
                                ) : stripeConnected ? (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-1.5 py-0 h-4 bg-amber-50 text-amber-700 border-amber-200 cursor-pointer hover:bg-amber-100"
                                    title="Not linked to a Stripe customer — click to link"
                                    onClick={(e) => { e.stopPropagation(); navigate(`/debtors/${debtor.id}`); }}
                                  >
                                    <AlertTriangle className="h-2.5 w-2.5 mr-0.5" />
                                    Stripe: Not linked
                                  </Badge>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          <div className="space-y-1 max-w-xs">
                            {debtor.contacts && debtor.contacts.length > 0 ? (
                              debtor.contacts.slice(0, 3).map((contact, _idx) => (
                                <div key={contact.id} className="flex items-center gap-2 text-xs">
                                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                    contact.is_primary ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                                  }`}>
                                    <User className="h-3 w-3" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <span className="font-medium truncate block">{contact.name}</span>
                                    {contact.email && (
                                      <span className="text-muted-foreground truncate block">{contact.email}</span>
                                    )}
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="flex items-center gap-2 text-xs">
                                <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-muted text-muted-foreground">
                                  <User className="h-3 w-3" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <span className="text-muted-foreground truncate block">{debtor.email}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center" onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          <div className="flex items-center justify-center gap-1">
                            {debtor.email_status && debtor.email_status !== 'unknown' && (
                              <EmailStatusBadge 
                                status={debtor.email_status} 
                                bounceReason={debtor.last_bounce_reason}
                                size="sm"
                              />
                            )}
                            {debtor.account_outreach_enabled ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                <Zap className="h-3 w-3 mr-1" />
                                ON
                              </Badge>
                            ) : (
                              !debtor.email_status || debtor.email_status === 'unknown' ? (
                                <span className="text-xs text-muted-foreground">—</span>
                              ) : null
                            )}
                          </div>
                        </TableCell>
                        <TableCell onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            debtor.type === "B2B" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                          }`}>
                            {debtor.type || "N/A"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums" onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          {currencyFilter !== "all" ? getCurrencySymbol(currencyFilter) : "$"}{(debtor.total_open_balance ?? debtor.current_balance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums" onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          {debtor.credit_limit != null && debtor.credit_limit > 0 ? (() => {
                            const util = calculateCreditUtilization(
                              debtor.total_open_balance ?? debtor.current_balance ?? 0,
                              debtor.credit_limit,
                            );
                            return (
                              <div className="flex flex-col items-end">
                                <span className="font-medium text-sm">
                                  ${debtor.credit_limit.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                                </span>
                                <span className={`text-[11px] ${
                                  util.status === "critical"
                                    ? "text-destructive font-medium"
                                    : util.status === "warning"
                                      ? "text-amber-600"
                                      : "text-muted-foreground"
                                }`}>
                                  {util.utilizationPct}% used
                                </span>
                              </div>
                            );
                          })() : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center tabular-nums" onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          {debtor.open_invoices_count || 0}
                        </TableCell>
                        <TableCell className="text-center" onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          {(() => {
                            // Use calculated Avg DPD from hook, fallback to stored value
                            const calculatedDpd = getAccountAvgDPD(accountsAvgDPD, debtor.id);
                            const displayDpd = calculatedDpd ?? debtor.avg_days_to_pay;
                            return (
                              <span className={`font-medium tabular-nums ${
                                (displayDpd || 0) > 60 ? "text-destructive" :
                                (displayDpd || 0) > 30 ? "text-orange-500" : ""
                              }`}>
                                {displayDpd !== null && displayDpd !== undefined && displayDpd > 0 
                                  ? Math.round(displayDpd) 
                                  : "—"}
                              </span>
                            );
                          })()}
                        </TableCell>
                        <TableCell className="text-center" onClick={() => navigate(`/debtors/${debtor.id}`)}>
                          {/* Risk Score: Higher = Riskier (inverted colors) */}
                          <span className={`font-medium tabular-nums ${
                            (debtor.payment_score || 50) <= 30 ? "text-green-600" :
                            (debtor.payment_score || 50) <= 55 ? "text-yellow-600" :
                            (debtor.payment_score || 50) <= 75 ? "text-orange-500" : "text-destructive"
                          }`}>
                            {debtor.payment_score ?? "—"}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * ROWS_PER_PAGE + 1} - {Math.min(currentPage * ROWS_PER_PAGE, sortedData.length)} of {sortedData.length}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-2">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>


      </div>

      {/* Duplicate Detector Dialog */}
      <DebtorDuplicateDetector
        open={showDuplicateDetector}
        onOpenChange={setShowDuplicateDetector}
        debtors={debtors}
        onMergeComplete={() => {
          fetchDebtors();
          setSelectedIds(new Set());
        }}
      />

      {/* Merge Dialog (from bulk selection) */}
      {showMergeDialog && selectedIds.size >= 2 && (
        <DebtorMergeDialog
          open={showMergeDialog}
          onOpenChange={setShowMergeDialog}
          debtors={debtors.filter(d => selectedIds.has(d.id))}
          onMergeComplete={() => {
            fetchDebtors();
            setSelectedIds(new Set());
          }}
        />
      )}

      {/* Manual Merge by Name/Email */}
      <DebtorManualMerge
        open={showManualMerge}
        onOpenChange={setShowManualMerge}
        debtors={debtors}
        onMergeComplete={() => {
          fetchDebtors();
          setSelectedIds(new Set());
        }}
      />
    </Layout>
  );
};

export default Debtors;
