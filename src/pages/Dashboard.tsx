import { useState, useEffect, useMemo, useRef } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";

import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import Layout from "@/components/layout/Layout";
import { UsageIndicator } from "@/components/billing/UsageIndicator";
import { User } from "@supabase/supabase-js";
import { DollarSign, FileText, TrendingUp, Clock, Eye, RefreshCw, Play, HeartPulse, ShieldAlert, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { InvoiceCollectabilityReport } from "@/components/invoices/InvoiceCollectabilityReport";
import EmailHealthCard from "@/components/dashboard/EmailHealthCard";
import { PaymentsActivityDashboard } from "@/components/dashboard/PaymentsActivityDashboard";
import { ProactiveEngagementWidget } from "@/components/dashboard/ProactiveEngagementWidget";

import { useSavedViews, ViewConfig } from "@/hooks/useSavedViews";
import { SavedViewsManager } from "@/components/dashboard/SavedViewsManager";
import { TaskDetailModal } from "@/components/tasks/TaskDetailModal";
import { CollectionTask } from "@/hooks/useCollectionTasks";
import { CollectionIntelligenceCard } from "@/components/ai/CollectionIntelligenceCard";
import { CollectionIntelligenceDashboard } from "@/components/ai/CollectionIntelligenceDashboard";
import { useEffectiveAccount } from "@/hooks/useEffectiveAccount";
import { getEffectiveAccountId } from "@/hooks/useAccountId";
import { useOrgAvgDPD } from "@/hooks/useAvgDPD";
import { useOnboardingCompletion } from "@/hooks/useOnboardingCompletion";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { IntegrationSetupModal } from "@/components/integrations/IntegrationSetupModal";
import { ContractSummaryCard } from "@/components/dashboard/ContractSummaryCard";
import { ContractIntelligenceSummary } from "@/components/dashboard/ContractIntelligenceSummary";
import { RevenueCommandCenter } from "@/components/dashboard/RevenueCommandCenter";

import { DashboardAskAI } from "@/components/dashboard/DashboardAskAI";
import { SmartIngestionButton } from "@/components/ingestion/SmartIngestionButton";
import { Sparkles, LayoutDashboard } from "lucide-react";



interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  due_date: string;
  status: string;
  payment_date: string | null;
  currency: string | null;
  debtors?: { name: string };
}

interface DashboardTask {
  id: string;
  summary: string;
  task_type: string;
  priority: string;
  status: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  debtor_id: string;
  invoice_id?: string | null;
  details?: string | null;
  ai_reasoning?: string | null;
  recommended_action?: string | null;
  assigned_to?: string | null;
  assigned_persona?: string | null;
  completed_at?: string | null;
  debtors?: { name: string; company_name: string };
  invoices?: { invoice_number: string };
}

const getCurrencySymbol = (currency: string) => {
  const symbols: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", CAD: "CA$", AUD: "A$" };
  return symbols[currency] || `${currency} `;
};

const DASHBOARD_TASK_PAGE_SIZE = 10;

const DashboardTasksList = ({ 
  tasks, tasksAssignedToMeOnly, setTasksAssignedToMeOnly, userId, onTaskClick, onNavigate 
}: { 
  tasks: DashboardTask[]; tasksAssignedToMeOnly: boolean; setTasksAssignedToMeOnly: (v: boolean) => void; 
  userId?: string; onTaskClick: (t: DashboardTask) => void; onNavigate: () => void; 
}) => {
  const [page, setPage] = useState(1);

  const displayTasks = useMemo(() => 
    tasksAssignedToMeOnly ? tasks.filter(t => t.assigned_to === userId) : tasks,
    [tasks, tasksAssignedToMeOnly, userId]
  );

  const totalPages = Math.ceil(displayTasks.length / DASHBOARD_TASK_PAGE_SIZE);
  const start = (page - 1) * DASHBOARD_TASK_PAGE_SIZE;
  const paginated = displayTasks.slice(start, start + DASHBOARD_TASK_PAGE_SIZE);

  // Reset page when filter changes
  useEffect(() => { setPage(1); }, [tasksAssignedToMeOnly]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base sm:text-lg">Open Tasks</CardTitle>
          <div className="flex items-center gap-2">
            <Button 
              variant={tasksAssignedToMeOnly ? "default" : "outline"} 
              size="sm" 
              onClick={() => setTasksAssignedToMeOnly(!tasksAssignedToMeOnly)}
            >
              Assigned to Me
            </Button>
            <Button variant="outline" size="sm" onClick={onNavigate}>
              View All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {displayTasks.length === 0 ? (
          <div className="text-center py-8 px-6">
            <p className="text-muted-foreground">
              {tasksAssignedToMeOnly ? "No tasks assigned to you" : "No open tasks"}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y">
              {paginated.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 px-4 sm:px-6 py-2.5 hover:bg-accent/50 cursor-pointer transition-colors"
                  onClick={() => onTaskClick(task)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{task.summary}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {task.debtors?.company_name || task.debtors?.name}
                      {task.invoices?.invoice_number && ` • #${task.invoices.invoice_number}`}
                    </p>
                  </div>
                  <Badge 
                    variant={task.priority === "urgent" ? "destructive" : task.priority === "high" ? "destructive" : task.priority === "medium" ? "default" : "secondary"}
                    className="shrink-0 text-xs"
                  >
                    {task.priority}
                  </Badge>
                  <Eye className="h-4 w-4 text-muted-foreground shrink-0" />
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-t">
                <p className="text-sm text-muted-foreground">
                  {start + 1}–{Math.min(start + DASHBOARD_TASK_PAGE_SIZE, displayTasks.length)} of {displayTasks.length}
                </p>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm px-2">{page} / {totalPages}</span>
                  <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

const Dashboard = () => {
  usePageTitle("Collections Hub");
  const navigate = useNavigate();
  const accountInfo = useEffectiveAccount();
  const { data: orgAvgDPD } = useOrgAvgDPD();
  const onboardingCompletion = useOnboardingCompletion();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const dashboardRequest = useRef<Promise<void> | null>(null);
  const [pendingTasks, setPendingTasks] = useState<DashboardTask[]>([]);
  const [selectedTask, setSelectedTask] = useState<CollectionTask | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [runningOutreach, setRunningOutreach] = useState(false);
  const [hideKbAgent, setHideKbAgent] = useState(() => localStorage.getItem('recouply_hide_kb_agent') === 'true');
  const [view, setView] = useState<"ask" | "dashboard">(() =>
    (localStorage.getItem("recouply_dashboard_view") as "ask" | "dashboard") || "ask"
  );
  useEffect(() => { localStorage.setItem("recouply_dashboard_view", view); }, [view]);
  const [integrationModal, setIntegrationModal] = useState<{ open: boolean; type: "stripe" | "quickbooks" | null }>({ 
    open: false, 
    type: null 
  });
  const [stats, setStats] = useState({
    totalOutstanding: 0,
    totalRecovered: 0,
    openInvoicesCount: 0,
    avgDaysPastDue: 0,
  });
  const [agingData, setAgingData] = useState([
    { bucket: "0-30", count: 0, amount: 0 },
    { bucket: "31-60", count: 0, amount: 0 },
    { bucket: "61-90", count: 0, amount: 0 },
    { bucket: "91-120", count: 0, amount: 0 },
    { bucket: "121+", count: 0, amount: 0 },
  ]);
  const [statusFilters, setStatusFilters] = useState<string[]>(["Open", "InPaymentPlan"]);
  const [tasksAssignedToMeOnly, setTasksAssignedToMeOnly] = useState(false);
  const [currencyFilter, setCurrencyFilter] = useState<string>("all");
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
  const dashboardFilters = useRef({ currencyFilter, statusFilters });
  dashboardFilters.current = { currencyFilter, statusFilters };

  // Saved views
  const {
    savedViews,
    activeView,
    saveView,
    updateView,
    deleteView,
    setDefaultView,
    loadView,
    clearActiveView
  } = useSavedViews('/dashboard');

  // Build current view config
  const currentConfig: ViewConfig = useMemo(() => ({
    filters: { statusFilters }
  }), [statusFilters]);

  // Apply loaded view config
  useEffect(() => {
    if (activeView?.view_config) {
      const config = activeView.view_config;
      if (config.filters) {
        if (config.filters.statusFilters !== undefined) setStatusFilters(config.filters.statusFilters);
      }
    }
  }, [activeView]);

  // Clean up hash fragment from OAuth redirects
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user && event !== "INITIAL_SESSION") {
          window.setTimeout(() => { void fetchDashboardData(); }, 0);
        } else if (event === 'SIGNED_OUT') {
          navigate("/login");
        }
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        // Check if user needs onboarding
        const { data: onboardingData } = await supabase
          .from('onboarding_progress')
          .select('completed_at, dismissed_at')
          .eq('user_id', session.user.id)
          .maybeSingle();
        
        if (onboardingData && !onboardingData.completed_at && !onboardingData.dismissed_at) {
          navigate('/onboarding');
          return;
        }
        
        fetchDashboardData();
      } else {
        navigate("/login");
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const getDaysPastDue = (dueDate: string): number => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const fetchDashboardData = async () => {
    if (dashboardRequest.current) return dashboardRequest.current;
    const request = loadDashboardData();
    dashboardRequest.current = request;
    try { await request; } finally { dashboardRequest.current = null; }
  };

  const loadDashboardData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;
      const accountId = await getEffectiveAccountId();
      if (!accountId) return;
      // Fetch all invoices with pagination to bypass 1000-row limit
      const allInvoices: any[] = [];
      let from = 0;
      const PAGE_SIZE = 1000;
      while (true) {
      const { data, error } = await supabase
          .from("invoices")
          .select("id, amount, due_date, status, payment_date, currency")
          .eq("user_id", accountId)
          .order("id")
          .range(from, from + PAGE_SIZE - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        allInvoices.push(...data);
        if (data.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
      }

      const { data: tasksData, error: tasksError } = await supabase
        .from("collection_tasks")
        .select("*, debtors(name, company_name), invoices(invoice_number)")
        .eq("user_id", accountId)
        .in("status", ["open", "in_progress"])
        .order("created_at", { ascending: false })
        .limit(25);

      // Detect available currencies
      const currencies = new Set<string>();
      allInvoices.forEach(inv => currencies.add(inv.currency || "USD"));
      setAvailableCurrencies(Array.from(currencies).sort());

      if (!tasksError) {
        setPendingTasks(tasksData || []);
      }

      // Use the latest filters even if the user changed them during the load.
      const { currencyFilter, statusFilters } = dashboardFilters.current;
      // Apply currency filter
      const currFiltered = currencyFilter === "all" 
        ? allInvoices 
        : allInvoices.filter(inv => (inv.currency || "USD") === currencyFilter);

      // Calculate Total Outstanding
      const outstanding = currFiltered
        .filter((inv) => inv.status === "Open" || inv.status === "InPaymentPlan")
        .reduce((sum, inv) => sum + Number(inv.amount), 0);

      // Calculate Total Recovered (last 90 days)
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      const recovered = currFiltered
        .filter((inv) => {
          if (inv.status !== "Paid" || !inv.payment_date) return false;
          const paymentDate = new Date(inv.payment_date);
          return paymentDate >= ninetyDaysAgo;
        })
        .reduce((sum, inv) => sum + Number(inv.amount), 0);

      // Calculate Open Invoices Count
      const openInvoices = currFiltered.filter((inv) => inv.status === "Open");
      const openCount = openInvoices.length;

      // Calculate Average Days Past Due for Open invoices
      const totalDaysPastDue = openInvoices.reduce((sum, inv) => {
        return sum + getDaysPastDue(inv.due_date);
      }, 0);
      const avgDays = openCount > 0 ? Math.round(totalDaysPastDue / openCount) : 0;

      setStats({
        totalOutstanding: outstanding,
        totalRecovered: recovered,
        openInvoicesCount: openCount,
        avgDaysPastDue: avgDays,
      });

      // Calculate Aging Buckets with status filters + currency filter
      const buckets = {
        "0-30": { count: 0, amount: 0 },
        "31-60": { count: 0, amount: 0 },
        "61-90": { count: 0, amount: 0 },
        "91-120": { count: 0, amount: 0 },
        "121+": { count: 0, amount: 0 },
      };

      const filteredInvoices = currFiltered.filter(inv => statusFilters.includes(inv.status));
      
      filteredInvoices.forEach((inv) => {
        const days = getDaysPastDue(inv.due_date);
        const amount = Number(inv.amount);

        if (days <= 30) {
          buckets["0-30"].count++;
          buckets["0-30"].amount += amount;
        } else if (days <= 60) {
          buckets["31-60"].count++;
          buckets["31-60"].amount += amount;
        } else if (days <= 90) {
          buckets["61-90"].count++;
          buckets["61-90"].amount += amount;
        } else if (days <= 120) {
          buckets["91-120"].count++;
          buckets["91-120"].amount += amount;
        } else {
          buckets["121+"].count++;
          buckets["121+"].amount += amount;
        }
      });

      setAgingData([
        { bucket: "0-30", count: buckets["0-30"].count, amount: buckets["0-30"].amount },
        { bucket: "31-60", count: buckets["31-60"].count, amount: buckets["31-60"].amount },
        { bucket: "61-90", count: buckets["61-90"].count, amount: buckets["61-90"].amount },
        { bucket: "91-120", count: buckets["91-120"].count, amount: buckets["91-120"].amount },
        { bucket: "121+", count: buckets["121+"].count, amount: buckets["121+"].amount },
      ]);

    } catch (error: any) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  const toggleStatusFilter = (status: string) => {
    setStatusFilters(prev => 
      prev.includes(status) 
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  const runOutreach = async () => {
    setRunningOutreach(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-template-based-messages');
      
      if (error) throw error;
      
      if (data?.sent > 0) {
        toast.success(`Sent ${data.sent} outreach messages`);
      } else if (data?.skipped > 0) {
        toast.info(`No new messages to send. ${data.skipped} already sent.`);
      } else {
        toast.info("No invoices matched template criteria today");
      }
    } catch (err: any) {
      console.error('Error running outreach:', err);
      toast.error(err.message || 'Failed to run outreach');
    } finally {
      setRunningOutreach(false);
    }
  };


  const handleTaskClick = (task: DashboardTask) => {
    setSelectedTask({
      id: task.id,
      user_id: '',
      debtor_id: task.debtor_id,
      invoice_id: task.invoice_id || undefined,
      task_type: task.task_type,
      priority: task.priority as 'low' | 'normal' | 'high' | 'urgent',
      status: task.status as 'open' | 'in_progress' | 'done' | 'cancelled',
      summary: task.summary,
      details: task.details || undefined,
      ai_reasoning: task.ai_reasoning || undefined,
      recommended_action: task.recommended_action || undefined,
      assigned_to: task.assigned_to || undefined,
      assigned_persona: task.assigned_persona || undefined,
      due_date: task.due_date || undefined,
      completed_at: task.completed_at || undefined,
      created_at: task.created_at,
      updated_at: task.updated_at,
    });
    setTaskModalOpen(true);
  };

  const handleTaskStatusChange = async (taskId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("collection_tasks")
        .update({ status, completed_at: status === 'done' ? new Date().toISOString() : null })
        .eq("id", taskId);

      if (error) throw error;
      toast.success("Task updated");
      fetchDashboardData();
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Failed to update task");
    }
  };

  const handleTaskArchive = async (taskId: string) => {
    try {
      const { error } = await supabase
        .from("collection_tasks")
        .update({ is_archived: true, archived_at: new Date().toISOString() })
        .eq("id", taskId);

      if (error) throw error;
      toast.success("Task archived");
      fetchDashboardData();
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error("Failed to delete task");
    }
  };

  const handleTaskAssign = async (taskId: string, assignedTo: string | null, assignedPersona: string | null) => {
    try {
      const { error } = await supabase
        .from("collection_tasks")
        .update({ 
          assigned_to: assignedTo, 
          assigned_persona: assignedPersona 
        })
        .eq("id", taskId);

      if (error) throw error;
      fetchDashboardData();
    } catch (error) {
      console.error("Error assigning task:", error);
      toast.error("Failed to assign task");
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [statusFilters, currencyFilter]);

  if (loading || !user) {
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
      <div className="space-y-4 sm:space-y-6 lg:space-y-8">
        
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            {accountInfo.ownerLogoUrl && (
              <img 
                src={accountInfo.ownerLogoUrl}
                alt="Company logo" 
                className="h-10 w-10 sm:h-12 sm:w-12 object-contain rounded-md border border-border/50 bg-background/50 p-1"
              />
            )}
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Collections Hub
              </div>
              <h1 className="page-header-title">
                Welcome back
              </h1>
              <p className="page-header-subtitle mt-0">
                Your collections dashboard — invoices, payments and outreach in one place.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SmartIngestionButton variant="outline" />
            <div className="inline-flex rounded-md border bg-muted/40 p-0.5">
              <Button
                size="sm"
                variant={view === "ask" ? "default" : "ghost"}
                className="h-8"
                onClick={() => setView("ask")}
              >
                <Sparkles className="h-3.5 w-3.5 mr-1.5" /> AI Command Center
              </Button>
              <Button
                size="sm"
                variant={view === "dashboard" ? "default" : "ghost"}
                className="h-8"
                onClick={() => setView("dashboard")}
              >
                <LayoutDashboard className="h-3.5 w-3.5 mr-1.5" /> Classic
              </Button>
            </div>
            <SavedViewsManager
              savedViews={savedViews}
              activeView={activeView}
              currentConfig={currentConfig}
              onSave={saveView}
              onUpdate={updateView}
              onDelete={deleteView}
              onSetDefault={setDefaultView}
              onLoad={loadView}
              onClear={clearActiveView}
            />
          </div>
        </div>


        {/* Executive Contracts & Collections Command Center */}
        <RevenueCommandCenter variant="collections" />

        {/* Contract Intelligence — always visible */}
        <ContractIntelligenceSummary />


        {view === "ask" ? (
          <DashboardAskAI />

        ) : (
        <>
        {/* Usage Indicator */}
        <UsageIndicator />

        {/* Knowledge Base Agent - Onboarding & Setup (hideable) */}
        {!onboardingCompletion.loading && !onboardingCompletion.isComplete && !hideKbAgent && (
          <Card className="border border-border border-l-2 border-l-primary bg-card shadow-sm">
            <CardContent className="pt-6 pb-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-base mb-1">Complete Your Account Setup</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      We want you to get the most out of Recouply.ai — improving your cash flow and assessing risks starts here. We just need a few things from you to unlock the full platform. Let's finish setting up so you can start recovering revenue.
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-muted-foreground hover:text-foreground shrink-0"
                  onClick={() => {
                    localStorage.setItem('recouply_hide_kb_agent', 'true');
                    setHideKbAgent(true);
                  }}
                >
                  Dismiss
                </Button>
              </div>

              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">Setup Progress</span>
                  <span className="font-medium">{onboardingCompletion.completedSteps} of {onboardingCompletion.totalSteps} complete</span>
                </div>
                <Progress value={onboardingCompletion.percentage} className="h-2" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                {onboardingCompletion.items.map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 text-sm px-3 py-2.5 rounded-md border cursor-pointer transition-all ${
                      item.completed
                        ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-950/30 dark:border-green-800 dark:text-green-400"
                        : "bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/30 dark:border-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-950/50 ring-1 ring-amber-200 dark:ring-amber-800 shadow-sm"
                    }`}
                    onClick={() => !item.completed && navigate(item.route)}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 animate-pulse" />
                    )}
                    <span className={item.completed ? "" : "font-medium"}>{item.label}</span>
                    {!item.completed && (
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 ml-auto text-amber-500" />
                    )}
                  </div>
                ))}
              </div>

              <Button onClick={() => navigate("/onboarding")} className="w-full">
                Continue Setup
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="enterprise-card hover:border-primary/40">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold">AI Collection Workflows</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Set up automated collection sequences for your invoices
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-0.5">
                    AI automation reduces manual follow-ups while preserving context
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <Button 
                    variant="outline"
                    onClick={runOutreach}
                    disabled={runningOutreach}
                    className="w-full sm:w-auto shrink-0"
                  >
                    {runningOutreach ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 mr-2" />
                    )}
                    Run Outreach Now
                  </Button>
                  <Button 
                    onClick={() => navigate("/settings/ai-workflows")}
                    className="w-full sm:w-auto shrink-0"
                  >
                    Configure Workflows
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="enterprise-card hover:border-primary/40">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                    <HeartPulse className="h-5 w-5 text-success" />
                    Daily Health Digest
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    View your daily collections health summary and AR metrics
                  </p>
                  <p className="text-xs text-muted-foreground/70 mt-0.5">
                    Every action logged for handoffs and audit trails
                  </p>
                </div>
                <Button 
                  variant="outline"
                  onClick={() => navigate("/daily-digest")}
                  className="w-full sm:w-auto shrink-0"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Digest
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Contract Intelligence — KPI summary + links */}
        <ContractIntelligenceSummary />

        {/* Contract Summary (CLM enabled only) */}
        <ContractSummaryCard />


        {/* Revenue Risk Card */}
        <Card className="enterprise-card hover:border-primary/40">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-warning" />
                  Revenue Risk & Collectability
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Multi-signal AR risk analysis with engagement-adjusted expected credit loss
                </p>
              </div>
              <Button 
                variant="outline"
                onClick={() => navigate("/revenue-risk")}
                className="w-full sm:w-auto shrink-0"
              >
                <Eye className="h-4 w-4 mr-2" />
                View Report
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 sm:p-6">
              <CardTitle className="text-xs sm:text-sm font-medium">Total Outstanding</CardTitle>
              <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <div className="text-lg sm:text-2xl font-bold">
                {currencyFilter !== "all" ? getCurrencySymbol(currencyFilter) : "$"}{stats.totalOutstanding.toLocaleString()}
                {currencyFilter !== "all" && <span className="text-xs font-normal text-muted-foreground ml-1">{currencyFilter}</span>}
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Open + In Payment Plan</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 sm:p-6">
              <CardTitle className="text-xs sm:text-sm font-medium">Recovered (90 Days)</CardTitle>
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <div className="text-lg sm:text-2xl font-bold">
                {currencyFilter !== "all" ? getCurrencySymbol(currencyFilter) : "$"}{stats.totalRecovered.toLocaleString()}
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Payments received</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 sm:p-6">
              <CardTitle className="text-xs sm:text-sm font-medium">Open Invoices</CardTitle>
              <FileText className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <div className="text-lg sm:text-2xl font-bold">{stats.openInvoicesCount}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Awaiting payment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4 sm:p-6">
              <CardTitle className="text-xs sm:text-sm font-medium">Avg Days Past Due</CardTitle>
              <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
              <div className={`text-lg sm:text-2xl font-bold ${
                (orgAvgDPD?.avg_dpd || 0) > 60 ? "text-destructive" :
                (orgAvgDPD?.avg_dpd || 0) > 30 ? "text-orange-500" : ""
              }`}>
                {orgAvgDPD?.avg_dpd !== null && orgAvgDPD?.avg_dpd !== undefined 
                  ? orgAvgDPD.avg_dpd 
                  : stats.avgDaysPastDue}
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">
                Across {orgAvgDPD?.total_open_invoices || stats.openInvoicesCount} open invoices
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Unified Revenue Intelligence */}
        <CollectionIntelligenceCard />

        {/* Proactive Engagement Actions */}
        <ProactiveEngagementWidget />

        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <CardTitle className="text-base sm:text-lg">Invoice Aging Analysis</CardTitle>
              <div className="flex gap-1 sm:gap-2 flex-wrap items-center">
                {availableCurrencies.length > 1 && (
                  <Select value={currencyFilter} onValueChange={setCurrencyFilter}>
                    <SelectTrigger className="w-[110px] h-8 text-xs">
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
                {["Open", "InPaymentPlan", "Paid", "Disputed", "Settled", "Canceled"].map((status) => (
                  <Badge
                    key={status}
                    variant={statusFilters.includes(status) ? "default" : "outline"}
                    className="cursor-pointer text-xs tap-target"
                    onClick={() => toggleStatusFilter(status)}
                  >
                    {status}
                  </Badge>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <ResponsiveContainer width="100%" height={250} className="sm:hidden">
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                  labelFormatter={(label) => `${label} days`}
                />
                <Bar dataKey="amount" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={300} className="hidden sm:block">
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bucket" />
                <YAxis />
                <Tooltip
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                  labelFormatter={(label) => `${label} days`}
                />
                <Bar dataKey="amount" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-4 text-center">
              {agingData.map((bucket) => (
                <div key={bucket.bucket}>
                  <p className="text-xs sm:text-sm font-medium">{bucket.bucket} days</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">{bucket.count} inv</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Intelligence Scorecards */}
        <CollectionIntelligenceDashboard />

        {/* Payments Activity */}
        <PaymentsActivityDashboard />

        {/* Email Health + Invoice Collectability */}
        <div className="grid gap-4 md:grid-cols-2">
          <EmailHealthCard />
          <InvoiceCollectabilityReport />
        </div>

        <DashboardTasksList
          tasks={pendingTasks}
          tasksAssignedToMeOnly={tasksAssignedToMeOnly}
          setTasksAssignedToMeOnly={setTasksAssignedToMeOnly}
          userId={user?.id}
          onTaskClick={handleTaskClick}
          onNavigate={() => navigate("/tasks")}
        />

        {/* Task Detail Modal */}
        </>
        )}

        <TaskDetailModal
          task={selectedTask}
          open={taskModalOpen}
          onOpenChange={setTaskModalOpen}
          onStatusChange={handleTaskStatusChange}
          onArchive={handleTaskArchive}
          onAssign={handleTaskAssign}
          onNoteAdded={fetchDashboardData}
        />

        {/* Integration Setup Modal */}
        <IntegrationSetupModal
          open={integrationModal.open}
          onOpenChange={(open) => setIntegrationModal({ ...integrationModal, open })}
          integrationType={integrationModal.type}
          onComplete={fetchDashboardData}
        />
      </div>
    </Layout>
  );
};

export default Dashboard;
