import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ChatMessage { role: "user" | "assistant" | "system"; content: string }

const log = (...a: unknown[]) => console.log("[dashboard-ai-chat]", ...a);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableKey) throw new Error("LOVABLE_API_KEY missing");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: accountId } = await supabase.rpc("get_effective_account_id", { p_user_id: user.id });
    if (!accountId) throw new Error("No account");

    const body = await req.json().catch(() => ({}));
    const messages: ChatMessage[] = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length) throw new Error("messages required");

    log("user", user.id, "account", accountId, "msgs", messages.length);

    // ---- Aggregate account-wide context ----
    const now = new Date();
    const asOfDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const todayISO = asOfDate.toISOString().slice(0, 10);

    const [debtorsRes, invoicesRes, tasksRes, paymentsRes, contractsRes, schedulesRes, draftsRes, sentOutreachRes] = await Promise.all([
      supabase.from("debtors")
        .select("id, name, email, current_balance, total_open_balance, avg_risk_score, max_risk_score, risk_tier, risk_tier_detailed, collections_health_score, collections_risk_score, health_tier, payment_score, avg_days_to_pay, max_days_past_due, open_invoices_count, disputed_invoices_count, industry, ai_sentiment_category, outreach_paused, is_archived")
        .eq("user_id", accountId).eq("is_archived", false).limit(300),
      supabase.from("invoices")
        .select("id, debtor_id, invoice_number, amount, amount_outstanding, total_amount, status, due_date, issue_date, currency, aging_bucket, is_archived, source_system, integration_source, payment_method, payment_terms")
        .eq("user_id", accountId).eq("is_archived", false)
        .in("status", ["Open", "PartiallyPaid", "InPaymentPlan", "Disputed"]).limit(500),
      supabase.from("collection_tasks")
        .select("id, summary, task_type, priority, status, due_date, debtor_id")
        .eq("user_id", accountId).in("status", ["pending", "in_progress"]).limit(200),
      supabase.from("payments")
        .select("id, debtor_id, invoice_id, amount, payment_date, currency, reference, reconciliation_status, source_system, notes")
        .eq("user_id", accountId).order("payment_date", { ascending: false }).limit(100),
      supabase.from("live_contract_imports")
        .select("id, debtor_id, contract_name, contract_type, status, staging_status, effective_date, term_end_date, contract_value, product_description, industry, confidence, file_name, metrics_jsonb, created_at")
        .eq("account_id", accountId)
        .not("status", "in", "(archived,deleted)")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase.from("contract_invoice_schedules")
        .select("id, import_id, debtor_id, scheduled_date, expected_due_date, amount, currency, billing_type, revenue_type, product_category, product_description, description, reconciliation_status, invoice_id, completion_status")
        .eq("account_id", accountId)
        .order("scheduled_date", { ascending: true })
        .limit(500),
      // Planned/scheduled AI outreach drafts (not yet sent)
      supabase.from("ai_drafts")
        .select("id, invoice_id, step_number, channel, subject, status, recommended_send_date, days_past_due, sent_at, auto_approved, created_at")
        .eq("user_id", accountId)
        .is("sent_at", null)
        .in("status", ["pending_approval", "approved"])
        .order("recommended_send_date", { ascending: true, nullsFirst: false })
        .limit(300),
      // Recent sent outreach (last 30d) for context on cadence
      supabase.from("outreach_logs")
        .select("id, invoice_id, debtor_id, channel, subject, status, sent_at, created_at")
        .eq("user_id", accountId)
        .order("created_at", { ascending: false })
        .limit(150),
    ]);


    if (debtorsRes.error) log("debtors error", debtorsRes.error);
    if (invoicesRes.error) log("invoices error", invoicesRes.error);
    if (tasksRes.error) log("tasks error", tasksRes.error);
    if (paymentsRes.error) log("payments error", paymentsRes.error);
    if (contractsRes.error) log("contracts error", contractsRes.error);
    if (schedulesRes.error) log("schedules error", schedulesRes.error);
    if (draftsRes.error) log("drafts error", draftsRes.error);
    if (sentOutreachRes.error) log("outreach error", sentOutreachRes.error);

    const debtors = debtorsRes.data || [];
    const invoices = invoicesRes.data || [];
    const tasks = tasksRes.data || [];
    const payments = paymentsRes.data || [];
    const contracts = contractsRes.data || [];
    const schedules = schedulesRes.data || [];
    const plannedDrafts = draftsRes.data || [];
    const sentOutreach = sentOutreachRes.data || [];

    // ---- Extended context: payment plans, activity history, inbound emails, risk history, CRM context, contract intelligence ----
    const ninetyDaysAgoISO = new Date(now.getTime() - 90 * 86400000).toISOString();
    const contractIds = (contracts as any[]).map((c) => c.id).filter(Boolean);

    const [
      paymentPlansRes, planInstallmentsRes, activitiesRes, inboundEmailsRes,
      riskHistoryRes, aiContextRes, csCasesRes, rcaRes,
      contractDatesRes, contractFlagsRes, contractRevenueRes, contractPocsRes, contractFieldsRes,
    ] = await Promise.all([
      supabase.from("payment_plans")
        .select("id, debtor_id, status, total_amount, installments_count, start_date, end_date, frequency, currency, total_paid, balance_remaining, missed_installments, created_at")
        .eq("user_id", accountId).order("created_at", { ascending: false }).limit(100),
      supabase.from("payment_plan_installments")
        .select("id, plan_id, sequence, due_date, amount, status, paid_amount, paid_at")
        .eq("user_id", accountId).order("due_date", { ascending: true }).limit(300),
      supabase.from("collection_activities")
        .select("id, debtor_id, invoice_id, activity_type, direction, channel, subject, sentiment, created_at")
        .eq("user_id", accountId).gte("created_at", ninetyDaysAgoISO).order("created_at", { ascending: false }).limit(100),
      supabase.from("inbound_emails")
        .select("id, debtor_id, invoice_id, from_email, subject, ai_summary, ai_category, ai_priority, ai_sentiment, action_status, status, created_at")
        .eq("user_id", accountId).eq("is_archived", false).gte("created_at", ninetyDaysAgoISO).order("created_at", { ascending: false }).limit(100),
      supabase.from("debtor_risk_history")
        .select("debtor_id, risk_score, risk_tier, health_score, change_reason, created_at")
        .eq("user_id", accountId).gte("created_at", ninetyDaysAgoISO).order("created_at", { ascending: false }).limit(100),
      supabase.from("debtor_ai_context")
        .select("debtor_id, crm_source, account_owner, account_health, renewal_risk, expansion_potential, recent_cases_summary, last_synced_at")
        .eq("user_id", accountId).limit(100),
      supabase.from("cs_cases")
        .select("id, debtor_id, case_number, subject, status, priority, sentiment, created_date, last_modified_date")
        .eq("user_id", accountId).order("last_modified_date", { ascending: false }).limit(100),
      supabase.from("rca_records")
        .select("id, debtor_id, root_cause, category, severity, status, summary, created_at")
        .eq("user_id", accountId).order("created_at", { ascending: false }).limit(100),
      contractIds.length
        ? supabase.from("contract_critical_dates").select("id, contract_id, date_type, due_date, description, is_resolved").in("contract_id", contractIds).limit(100)
        : Promise.resolve({ data: [], error: null } as any),
      contractIds.length
        ? supabase.from("contract_risk_flags").select("id, contract_id, flag_type, severity, description, status, created_at").in("contract_id", contractIds).limit(100)
        : Promise.resolve({ data: [], error: null } as any),
      contractIds.length
        ? supabase.from("contract_revenue_items").select("id, contract_id, item_name, amount, currency, revenue_type, recognition_method, start_date, end_date").in("contract_id", contractIds).limit(100)
        : Promise.resolve({ data: [], error: null } as any),
      contractIds.length
        ? supabase.from("contract_poc_details").select("id, contract_id, name, email, role, organization").in("contract_id", contractIds).limit(100)
        : Promise.resolve({ data: [], error: null } as any),
      contractIds.length
        ? supabase.from("live_contract_extracted_fields").select("id, import_id, field_name, field_value, confidence").in("import_id", contractIds).limit(100)
        : Promise.resolve({ data: [], error: null } as any),
    ]);

    if (paymentPlansRes.error) log("plans error", paymentPlansRes.error);
    if (planInstallmentsRes.error) log("installments error", planInstallmentsRes.error);
    if (activitiesRes.error) log("activities error", activitiesRes.error);
    if (inboundEmailsRes.error) log("inbound error", inboundEmailsRes.error);
    if (riskHistoryRes.error) log("risk history error", riskHistoryRes.error);
    if (aiContextRes.error) log("ai context error", aiContextRes.error);
    if (csCasesRes.error) log("cs cases error", csCasesRes.error);
    if (rcaRes.error) log("rca error", rcaRes.error);
    if (contractDatesRes.error) log("contract dates error", contractDatesRes.error);
    if (contractFlagsRes.error) log("contract flags error", contractFlagsRes.error);
    if (contractRevenueRes.error) log("contract revenue error", contractRevenueRes.error);
    if (contractPocsRes.error) log("contract pocs error", contractPocsRes.error);
    if (contractFieldsRes.error) log("contract fields error", contractFieldsRes.error);

    const paymentPlans = paymentPlansRes.data || [];
    const planInstallments = planInstallmentsRes.data || [];
    const activities = activitiesRes.data || [];
    const inboundEmails = inboundEmailsRes.data || [];
    const riskHistory = riskHistoryRes.data || [];
    const aiContextRows = aiContextRes.data || [];
    const csCases = csCasesRes.data || [];
    const rcaRecords = rcaRes.data || [];
    const contractDates = contractDatesRes.data || [];
    const contractFlags = contractFlagsRes.data || [];
    const contractRevenue = contractRevenueRes.data || [];
    const contractPocs = contractPocsRes.data || [];
    const contractFields = contractFieldsRes.data || [];

    log("counts", { debtors: debtors.length, invoices: invoices.length, tasks: tasks.length, payments: payments.length, contracts: contracts.length, schedules: schedules.length, plannedDrafts: plannedDrafts.length, sentOutreach: sentOutreach.length, paymentPlans: paymentPlans.length, activities: activities.length, inboundEmails: inboundEmails.length, riskHistory: riskHistory.length, csCases: csCases.length, rcaRecords: rcaRecords.length, contractFlags: contractFlags.length });

    const balOf = (i: any) => Number(i.amount_outstanding ?? i.balance ?? i.amount_due ?? i.total_amount ?? i.amount ?? 0);
    const dueISO = (i: any) => i.due_date ? String(i.due_date).slice(0, 10) : null;
    const dueDateUtc = (i: any) => {
      const value = dueISO(i);
      if (!value) return null;
      const [year, month, day] = value.split("-").map(Number);
      return new Date(Date.UTC(year, month - 1, day));
    };
    const isOverdue = (i: any) => !!dueISO(i) && dueISO(i)! < todayISO && balOf(i) > 0.005;
    const isArBacklog = (i: any) => (!dueISO(i) || dueISO(i)! >= todayISO) && balOf(i) > 0.005;
    const dpd = (i: any) => {
      const due = dueDateUtc(i);
      return due ? Math.max(0, Math.floor((asOfDate.getTime() - due.getTime()) / 86400000)) : 0;
    };

    const totalAR = invoices.reduce((s, i: any) => s + balOf(i), 0);
    const overdueInvoices = invoices.filter(isOverdue);
    const arBacklogInvoices = invoices.filter(isArBacklog);
    const totalOverdue = overdueInvoices.reduce((s, i: any) => s + balOf(i), 0);
    const totalArBacklog = arBacklogInvoices.reduce((s, i: any) => s + balOf(i), 0);

    // Aging buckets from invoices
    const agingBuckets: Record<string, { count: number; balance: number }> = {
      current: { count: 0, balance: 0 },
      "1-30": { count: 0, balance: 0 },
      "31-60": { count: 0, balance: 0 },
      "61-90": { count: 0, balance: 0 },
      "91-120": { count: 0, balance: 0 },
      "120+": { count: 0, balance: 0 },
    };
    for (const i of invoices as any[]) {
      const b = balOf(i);
      if (b <= 0.005) continue;
      const d = dpd(i);
      const k = !i.due_date || d <= 0 ? "current" : d <= 30 ? "1-30" : d <= 60 ? "31-60" : d <= 90 ? "61-90" : d <= 120 ? "91-120" : "120+";
      agingBuckets[k].count++;
      agingBuckets[k].balance += b;
    }

    // Risk tier breakdown
    const riskBreakdown: Record<string, number> = {};
    let totalCollectionsRisk = 0, scoredCount = 0;
    for (const d of debtors as any[]) {
      const tier = d.risk_tier_detailed || d.risk_tier || d.health_tier || "unscored";
      riskBreakdown[tier] = (riskBreakdown[tier] || 0) + 1;
      if (d.collections_risk_score != null) {
        totalCollectionsRisk += Number(d.collections_risk_score);
        scoredCount++;
      }
    }
    const avgRisk = scoredCount ? Math.round((totalCollectionsRisk / scoredCount) * 10) / 10 : null;

    // Account balances split by invoice date classification.
    const debtorBalanceMap: Record<string, number> = {};
    const debtorPastDueMap: Record<string, { balance: number; count: number }> = {};
    const debtorBacklogMap: Record<string, { balance: number; count: number }> = {};
    for (const i of invoices as any[]) {
      if (!i.debtor_id) continue;
      const balance = balOf(i);
      debtorBalanceMap[i.debtor_id] = (debtorBalanceMap[i.debtor_id] || 0) + balance;
      if (isOverdue(i)) {
        const current = debtorPastDueMap[i.debtor_id] || { balance: 0, count: 0 };
        debtorPastDueMap[i.debtor_id] = { balance: current.balance + balance, count: current.count + 1 };
      } else if (isArBacklog(i)) {
        const current = debtorBacklogMap[i.debtor_id] || { balance: 0, count: 0 };
        debtorBacklogMap[i.debtor_id] = { balance: current.balance + balance, count: current.count + 1 };
      }
    }

    // Per-debtor list of past-due invoices so the AI can always cite & link the
    // specific invoice driving an account's risk — even when it falls outside
    // the global top_past_due_invoices list.
    const debtorPastDueInvoiceMap: Record<string, Array<{
      id: string;
      invoice: string | null;
      balance: number;
      due_date: string | null;
      days_overdue: number;
    }>> = {};
    for (const i of invoices as any[]) {
      if (!isOverdue(i)) continue;
      const list = debtorPastDueInvoiceMap[i.debtor_id] || (debtorPastDueInvoiceMap[i.debtor_id] = []);
      list.push({
        id: i.id,
        invoice: i.invoice_number || null,
        balance: Math.round(balOf(i) * 100) / 100,
        due_date: i.due_date || null,
        days_overdue: dpd(i),
      });
    }
    // Sort each debtor's invoices by balance desc, cap at 5 per account
    for (const k of Object.keys(debtorPastDueInvoiceMap)) {
      debtorPastDueInvoiceMap[k] = debtorPastDueInvoiceMap[k]
        .sort((a, b) => b.balance - a.balance)
        .slice(0, 5);
    }

    const topRisk = (debtors as any[])
      .map((d) => ({
        id: d.id,
        name: d.name,
        balance: Math.round((debtorPastDueMap[d.id]?.balance || 0) * 100) / 100,
        past_due_balance: Math.round((debtorPastDueMap[d.id]?.balance || 0) * 100) / 100,
        past_due_invoice_count: debtorPastDueMap[d.id]?.count || 0,
        past_due_invoices: debtorPastDueInvoiceMap[d.id] || [],
        ar_backlog_balance: Math.round((debtorBacklogMap[d.id]?.balance || 0) * 100) / 100,
        ar_backlog_invoice_count: debtorBacklogMap[d.id]?.count || 0,
        risk_tier: d.risk_tier_detailed || d.risk_tier || "unscored",
        health_tier: d.health_tier,
        risk_score: d.collections_risk_score,
        health_score: d.collections_health_score,
        payment_score: d.payment_score,
        avg_days_to_pay: d.avg_days_to_pay,
        max_dpd: d.max_days_past_due,
        open_invoice_count: d.open_invoices_count,
        industry: d.industry,
        sentiment: d.ai_sentiment_category,
      }))
      .filter((d) => d.balance > 0)
      .sort((a, b) => (Number(b.risk_score) || 0) * b.balance - (Number(a.risk_score) || 0) * a.balance)
      .slice(0, 15);

    const topArBacklogAccounts = (debtors as any[])
      .map((d) => ({
        id: d.id,
        name: d.name,
        ar_backlog_balance: Math.round((debtorBacklogMap[d.id]?.balance || 0) * 100) / 100,
        ar_backlog_invoice_count: debtorBacklogMap[d.id]?.count || 0,
        past_due_balance: Math.round((debtorPastDueMap[d.id]?.balance || 0) * 100) / 100,
      }))
      .filter((d) => d.ar_backlog_balance > 0)
      .sort((a, b) => b.ar_backlog_balance - a.ar_backlog_balance)
      .slice(0, 15);

    // Top past-due invoices by balance
    const debtorNameMap = new Map((debtors as any[]).map((d) => [d.id, d.name]));
    const topPastDueInvoices = [...invoices]
      .filter((i: any) => isOverdue(i))
      .sort((a: any, b: any) => balOf(b) - balOf(a))
      .slice(0, 50)
      .map((i: any) => ({
        id: i.id,
        invoice: i.invoice_number,
        debtor_id: i.debtor_id,
        debtor: debtorNameMap.get(i.debtor_id) || "—",
        balance: Math.round(balOf(i) * 100) / 100,
        status: i.status,
        due_date: i.due_date,
        days_overdue: dpd(i),
        currency: i.currency,
        aging: i.aging_bucket,
        ar_classification: "Past Due",
        source: i.source_system || i.integration_source || "manual",
        payment_terms: i.payment_terms,
        issue_date: i.issue_date,
      }));

    const topArBacklogInvoices = [...invoices]
      .filter((i: any) => isArBacklog(i))
      .sort((a: any, b: any) => balOf(b) - balOf(a))
      .slice(0, 50)
      .map((i: any) => ({
        id: i.id,
        invoice: i.invoice_number,
        debtor_id: i.debtor_id,
        debtor: debtorNameMap.get(i.debtor_id) || "—",
        balance: Math.round(balOf(i) * 100) / 100,
        status: i.status,
        due_date: i.due_date,
        days_overdue: 0,
        currency: i.currency,
        aging: i.aging_bucket,
        ar_classification: "AR Backlog",
        source: i.source_system || i.integration_source || "manual",
        payment_terms: i.payment_terms,
        issue_date: i.issue_date,
      }));

    const taskSummary = {
      total_open: tasks.length,
      by_priority: tasks.reduce((acc: Record<string, number>, t: any) => {
        acc[t.priority || "normal"] = (acc[t.priority || "normal"] || 0) + 1;
        return acc;
      }, {}),
      sample: (tasks as any[]).slice(0, 12).map((t) => ({
        summary: t.summary,
        type: t.task_type,
        priority: t.priority,
        due_date: t.due_date,
        debtor: debtorNameMap.get(t.debtor_id) || null,
      })),
    };

    const invoiceSourceBreakdown = (invoices as any[]).reduce((acc: Record<string, { count: number; balance: number }>, i: any) => {
      const src = i.source_system || i.integration_source || "manual";
      if (!acc[src]) acc[src] = { count: 0, balance: 0 };
      acc[src].count += 1;
      acc[src].balance += balOf(i);
      return acc;
    }, {});
    for (const k of Object.keys(invoiceSourceBreakdown)) {
      invoiceSourceBreakdown[k].balance = Math.round(invoiceSourceBreakdown[k].balance * 100) / 100;
    }

    const paymentSourceBreakdown = (payments as any[]).reduce((acc: Record<string, number>, p: any) => {
      const src = p.source_system || "manual";
      acc[src] = (acc[src] || 0) + 1;
      return acc;
    }, {});

    const last30 = new Date(now.getTime() - 30 * 86400000).toISOString().slice(0, 10);
    const last7 = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
    const recent30 = (payments as any[]).filter((p) => p.payment_date >= last30);
    const recent7 = (payments as any[]).filter((p) => p.payment_date >= last7);
    const invoiceNumberMap = new Map((invoices as any[]).map((i: any) => [i.id, i.invoice_number]));
    const reconciliationBreakdown = (payments as any[]).reduce((acc: Record<string, number>, p: any) => {
      const k = p.reconciliation_status || "unreconciled";
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});
    const paymentSummary = {
      total_recent_count: payments.length,
      recent_7d_count: recent7.length,
      recent_7d_total: Math.round(recent7.reduce((s, p) => s + Number(p.amount || 0), 0) * 100) / 100,
      recent_30d_count: recent30.length,
      recent_30d_total: Math.round(recent30.reduce((s, p) => s + Number(p.amount || 0), 0) * 100) / 100,
      last_payment_date: (payments[0] as any)?.payment_date || null,
      reconciliation_breakdown: reconciliationBreakdown,
    };
    const recentPaymentsSample = (payments as any[]).slice(0, 50).map((p: any) => ({
      id: p.id,
      debtor_id: p.debtor_id,
      debtor: debtorNameMap.get(p.debtor_id) || null,
      invoice_id: p.invoice_id,
      invoice: p.invoice_id ? (invoiceNumberMap.get(p.invoice_id) || null) : null,
      amount: Math.round(Number(p.amount || 0) * 100) / 100,
      currency: p.currency,
      payment_date: p.payment_date,
      reference: p.reference,
      reconciliation_status: p.reconciliation_status || "unreconciled",
      source: p.source_system || "manual",
      notes: p.notes,
    }));


    const portfolio = {
      debtor_count: debtors.length,
      active_debtors_with_balance: Object.values(debtorBalanceMap).filter((b) => b > 0).length,
      total_ar_open: Math.round(totalAR * 100) / 100,
      total_overdue: Math.round(totalOverdue * 100) / 100,
      total_ar_backlog: Math.round(totalArBacklog * 100) / 100,
      open_invoice_count: invoices.length,
      overdue_invoice_count: overdueInvoices.length,
      ar_backlog_invoice_count: arBacklogInvoices.length,
      avg_collections_risk_score: avgRisk,
      risk_tier_breakdown: riskBreakdown,
      aging_buckets: Object.fromEntries(
        Object.entries(agingBuckets).map(([k, v]) => [k, { count: v.count, balance: Math.round(v.balance * 100) / 100 }]),
      ),
    };

    // ---- Live Contracts library summary (full lifecycle, not just 90d) ----
    const todayMs = asOfDate.getTime();
    const horizonDays = (n: number) => new Date(todayMs + n * 86400000).toISOString().slice(0, 10);
    const in30 = horizonDays(30);
    const in90 = horizonDays(90);
    const in180 = horizonDays(180);
    const in365 = horizonDays(365);
    const in730 = horizonDays(730);
    const contractsByStatus: Record<string, number> = {};
    let totalContractValue = 0;
    const expiringSoon: any[] = [];          // next 90d (kept for back-compat)
    const expiringNext30: any[] = [];
    const expiringNext180: any[] = [];
    const expiringNext12mo: any[] = [];      // next 365d
    const expiringNext24mo: any[] = [];      // next 730d
    const expiredOpen: any[] = [];
    const renewalsNext12mo: any[] = [];
    for (const c of contracts as any[]) {
      const k = c.staging_status || c.status || "unknown";
      contractsByStatus[k] = (contractsByStatus[k] || 0) + 1;
      if (c.contract_value) totalContractValue += Number(c.contract_value) || 0;
      if (c.term_end_date) {
        const end = String(c.term_end_date).slice(0, 10);
        if (end < todayISO) expiredOpen.push(c);
        else {
          if (end <= in30) expiringNext30.push(c);
          if (end <= in90) expiringSoon.push(c);
          if (end <= in180) expiringNext180.push(c);
          if (end <= in365) expiringNext12mo.push(c);
          if (end <= in730) expiringNext24mo.push(c);
        }
      }
      // Renewal detection: explicit renewal date OR term_end (proxy for renewal moment)
      const renewalDate = (c as any).renewal_date || (c as any).next_renewal_date || c.term_end_date;
      if (renewalDate) {
        const r = String(renewalDate).slice(0, 10);
        if (r >= todayISO && r <= in365) renewalsNext12mo.push(c);
      }
    }
    const contractList = (contracts as any[]).slice(0, 100).map((c) => ({
      id: c.id,
      name: c.contract_name || c.file_name,
      debtor: debtorNameMap.get(c.debtor_id) || null,
      debtor_id: c.debtor_id,
      type: c.contract_type,
      status: c.staging_status || c.status,
      effective_date: c.effective_date,
      term_end_date: c.term_end_date,
      renewal_date: (c as any).renewal_date || (c as any).next_renewal_date || null,
      auto_renewal: (c as any).auto_renewal ?? null,
      contract_value: c.contract_value ? Math.round(Number(c.contract_value) * 100) / 100 : null,
      industry: c.industry,
      product: c.product_description,
    }));

    // Schedule reconciliation summary (full lifecycle of schedule rows)
    const scheduleStatus: Record<string, number> = { matched: 0, partial: 0, unclear: 0, missing: 0, pending: 0 };
    let upcomingBillings = 0, upcomingBillingValue = 0;
    let upcomingBillings12mo = 0, upcomingBillingValue12mo = 0;
    for (const s of schedules as any[]) {
      const k = (s.reconciliation_status || "pending") as keyof typeof scheduleStatus;
      scheduleStatus[k] = (scheduleStatus[k] ?? 0) + 1;
      if (s.scheduled_date) {
        const sd = String(s.scheduled_date).slice(0, 10);
        if (sd >= todayISO) {
          upcomingBillings++;
          upcomingBillingValue += Number(s.amount || 0);
          if (sd <= in365) {
            upcomingBillings12mo++;
            upcomingBillingValue12mo += Number(s.amount || 0);
          }
        }
      }
    }

    const contractPortfolio = {
      total_contracts: contracts.length,
      by_status: contractsByStatus,
      total_contract_value: Math.round(totalContractValue * 100) / 100,
      expiring_next_30d_count: expiringNext30.length,
      expiring_next_90d_count: expiringSoon.length,
      expiring_next_180d_count: expiringNext180.length,
      expiring_next_12mo_count: expiringNext12mo.length,
      expiring_next_24mo_count: expiringNext24mo.length,
      renewals_next_12mo_count: renewalsNext12mo.length,
      expired_count: expiredOpen.length,
      schedule_reconciliation: scheduleStatus,
      upcoming_billings_count: upcomingBillings,
      upcoming_billings_value: Math.round(upcomingBillingValue * 100) / 100,
      upcoming_billings_next_12mo_count: upcomingBillings12mo,
      upcoming_billings_next_12mo_value: Math.round(upcomingBillingValue12mo * 100) / 100,
    };

    // ---- Planned outreach (AI drafts not yet sent) + recent sent cadence ----
    const invoiceById = new Map((invoices as any[]).map((i: any) => [i.id, i]));
    const in7 = horizonDays(7);
    const in30Out = horizonDays(30);
    const plannedByStatus: Record<string, number> = {};
    const plannedByDebtor: Record<string, { debtor_id: string; debtor: string | null; count: number; next_send: string | null }> = {};
    let plannedNext7 = 0, plannedNext30 = 0, plannedOverdueToSend = 0;
    const plannedSample = (plannedDrafts as any[])
      .slice(0, 50)
      .map((d: any) => {
        const inv = invoiceById.get(d.invoice_id);
        const debtorId = inv?.debtor_id || null;
        plannedByStatus[d.status] = (plannedByStatus[d.status] || 0) + 1;
        const send = d.recommended_send_date ? String(d.recommended_send_date).slice(0, 10) : null;
        if (send && send <= in7 && send >= todayISO) plannedNext7++;
        if (send && send <= in30Out && send >= todayISO) plannedNext30++;
        if (send && send < todayISO) plannedOverdueToSend++;
        if (debtorId) {
          const existing = plannedByDebtor[debtorId];
          if (!existing) {
            plannedByDebtor[debtorId] = { debtor_id: debtorId, debtor: debtorNameMap.get(debtorId) || null, count: 1, next_send: send };
          } else {
            existing.count++;
            if (send && (!existing.next_send || send < existing.next_send)) existing.next_send = send;
          }
        }
        return {
          id: d.id,
          invoice_id: d.invoice_id,
          invoice: inv?.invoice_number || null,
          debtor_id: debtorId,
          debtor: debtorId ? (debtorNameMap.get(debtorId) || null) : null,
          step: d.step_number,
          channel: d.channel,
          subject: d.subject,
          status: d.status,
          recommended_send_date: send,
          days_past_due: d.days_past_due,
          auto_approved: d.auto_approved,
          balance: inv ? Math.round(balOf(inv) * 100) / 100 : null,
        };
      });

    const sentLast30Cutoff = new Date(now.getTime() - 30 * 86400000).toISOString();
    const sentLast30 = (sentOutreach as any[]).filter((o) => (o.sent_at || o.created_at) >= sentLast30Cutoff);
    const sentChannelBreakdown = sentLast30.reduce((acc: Record<string, number>, o: any) => {
      acc[o.channel || "unknown"] = (acc[o.channel || "unknown"] || 0) + 1;
      return acc;
    }, {});

    const outreachPlan = {
      planned_total: plannedDrafts.length,
      planned_next_7d: plannedNext7,
      planned_next_30d: plannedNext30,
      planned_overdue_to_send: plannedOverdueToSend,
      planned_by_status: plannedByStatus,
      sent_last_30d_count: sentLast30.length,
      sent_last_30d_by_channel: sentChannelBreakdown,
      accounts_with_planned_outreach: Object.keys(plannedByDebtor).length,
      top_accounts_with_planned_outreach: Object.values(plannedByDebtor)
        .sort((a, b) => b.count - a.count)
        .slice(0, 15),
    };


    // ---- Payment plans summary ----
    const installmentsByPlan: Record<string, any[]> = {};
    for (const inst of planInstallments as any[]) {
      (installmentsByPlan[inst.plan_id] ||= []).push(inst);
    }
    const plansByStatus: Record<string, number> = {};
    const paymentPlansSample = (paymentPlans as any[]).map((p) => {
      plansByStatus[p.status || "unknown"] = (plansByStatus[p.status || "unknown"] || 0) + 1;
      const insts = installmentsByPlan[p.id] || [];
      const paid = insts.filter((i) => i.status === "paid").length;
      const missed = insts.filter((i) => i.status === "missed" || i.status === "overdue").length;
      const nextDue = insts.find((i) => i.status === "pending" || i.status === "scheduled");
      return {
        id: p.id, debtor_id: p.debtor_id, debtor: debtorNameMap.get(p.debtor_id) || null,
        status: p.status, total_amount: Number(p.total_amount || 0), total_paid: Number(p.total_paid || 0),
        balance_remaining: Number(p.balance_remaining || 0), installments_count: p.installments_count,
        installments_paid: paid, installments_missed: missed,
        next_due_date: nextDue?.due_date || null, next_due_amount: nextDue?.amount || null,
        frequency: p.frequency, currency: p.currency, start_date: p.start_date, end_date: p.end_date,
      };
    });
    const paymentPlansSummary = {
      total_plans: paymentPlans.length, by_status: plansByStatus,
      total_outstanding: Math.round(paymentPlansSample.reduce((s, p) => s + (p.balance_remaining || 0), 0) * 100) / 100,
    };

    // ---- Collection activity history (90d) ----
    const activitiesByType: Record<string, number> = {};
    for (const a of activities as any[]) activitiesByType[a.activity_type || "other"] = (activitiesByType[a.activity_type || "other"] || 0) + 1;
    const activitiesSample = (activities as any[]).slice(0, 50).map((a) => ({
      id: a.id, debtor: debtorNameMap.get(a.debtor_id) || null, debtor_id: a.debtor_id,
      invoice_id: a.invoice_id, type: a.activity_type, direction: a.direction, channel: a.channel,
      subject: a.subject, sentiment: a.sentiment, created_at: a.created_at,
    }));

    // ---- Inbound emails (90d) ----
    const inboundByCategory: Record<string, number> = {};
    const inboundByPriority: Record<string, number> = {};
    for (const e of inboundEmails as any[]) {
      inboundByCategory[e.ai_category || "uncategorized"] = (inboundByCategory[e.ai_category || "uncategorized"] || 0) + 1;
      inboundByPriority[e.ai_priority || "normal"] = (inboundByPriority[e.ai_priority || "normal"] || 0) + 1;
    }
    const inboundSample = (inboundEmails as any[]).slice(0, 40).map((e) => ({
      id: e.id, debtor: debtorNameMap.get(e.debtor_id) || null, debtor_id: e.debtor_id,
      invoice_id: e.invoice_id, from: e.from_email, subject: e.subject, summary: e.ai_summary,
      category: e.ai_category, priority: e.ai_priority, sentiment: e.ai_sentiment,
      action_status: e.action_status, created_at: e.created_at,
    }));

    // ---- Risk score trajectory ----
    const riskHistorySample = (riskHistory as any[]).slice(0, 60).map((r) => ({
      debtor: debtorNameMap.get(r.debtor_id) || null, debtor_id: r.debtor_id,
      risk_score: r.risk_score, risk_tier: r.risk_tier, health_score: r.health_score,
      reason: r.change_reason, created_at: r.created_at,
    }));

    // ---- CRM-synced AI context ----
    const crmContextSample = (aiContextRows as any[]).slice(0, 60).map((c) => ({
      debtor: debtorNameMap.get(c.debtor_id) || null, debtor_id: c.debtor_id,
      crm_source: c.crm_source, account_owner: c.account_owner, account_health: c.account_health,
      renewal_risk: c.renewal_risk, expansion_potential: c.expansion_potential,
      recent_cases_summary: c.recent_cases_summary, last_synced_at: c.last_synced_at,
    }));

    // ---- Salesforce cases & RCA records ----
    const csCasesSummary = {
      total: csCases.length,
      by_status: (csCases as any[]).reduce((acc: Record<string, number>, c: any) => { acc[c.status || "unknown"] = (acc[c.status || "unknown"] || 0) + 1; return acc; }, {}),
      sample: (csCases as any[]).slice(0, 40).map((c) => ({
        id: c.id, debtor: debtorNameMap.get(c.debtor_id) || null, debtor_id: c.debtor_id,
        case_number: c.case_number, subject: c.subject, status: c.status, priority: c.priority,
        sentiment: c.sentiment, last_modified: c.last_modified_date,
      })),
    };
    const rcaSummary = {
      total: rcaRecords.length,
      sample: (rcaRecords as any[]).slice(0, 30).map((r) => ({
        id: r.id, debtor: debtorNameMap.get(r.debtor_id) || null, debtor_id: r.debtor_id,
        root_cause: r.root_cause, category: r.category, severity: r.severity,
        status: r.status, summary: r.summary, created_at: r.created_at,
      })),
    };

    // ---- Contract intelligence detail ----
    const contractNameMap = new Map((contracts as any[]).map((c) => [c.id, c.contract_name || c.file_name]));
    const contractDebtorMap = new Map((contracts as any[]).map((c) => [c.id, c.debtor_id]));
    const linkContract = (id: string) => ({ contract: contractNameMap.get(id) || null, contract_id: id, debtor: debtorNameMap.get(contractDebtorMap.get(id) as string) || null, debtor_id: contractDebtorMap.get(id) || null });
    const contractIntelligence = {
      critical_dates: (contractDates as any[]).map((d) => ({ ...linkContract(d.contract_id), date_type: d.date_type, due_date: d.due_date, description: d.description, is_resolved: d.is_resolved })),
      risk_flags: (contractFlags as any[]).map((f) => ({ ...linkContract(f.contract_id), flag_type: f.flag_type, severity: f.severity, description: f.description, status: f.status })),
      revenue_items: (contractRevenue as any[]).map((r) => ({ ...linkContract(r.contract_id), item_name: r.item_name, amount: r.amount, currency: r.currency, revenue_type: r.revenue_type, recognition_method: r.recognition_method, start_date: r.start_date, end_date: r.end_date })),
      pocs: (contractPocs as any[]).map((p) => ({ ...linkContract(p.contract_id), name: p.name, email: p.email, role: p.role, organization: p.organization })),
      extracted_fields: (contractFields as any[]).map((f) => ({ ...linkContract(f.import_id), field_name: f.field_name, field_value: f.field_value, confidence: f.confidence })),
    };

    const context = {
      as_of: todayISO,
      portfolio,
      top_risk_accounts: topRisk,
      top_ar_backlog_accounts: topArBacklogAccounts,
      top_past_due_invoices: topPastDueInvoices,
      top_ar_backlog_invoices: topArBacklogInvoices,
      tasks: taskSummary,
      recent_payments: paymentSummary,
      recent_payments_sample: recentPaymentsSample,

      invoice_source_breakdown: invoiceSourceBreakdown,
      payment_source_breakdown: paymentSourceBreakdown,
      contracts_library: contractPortfolio,
      contracts_sample: contractList,
      contracts_expiring_next_90d: expiringSoon.slice(0, 25).map((c) => ({
        id: c.id, name: c.contract_name || c.file_name, debtor: debtorNameMap.get(c.debtor_id) || null,
        debtor_id: c.debtor_id, term_end_date: c.term_end_date, contract_value: c.contract_value,
      })),
      contracts_renewals_next_12mo: renewalsNext12mo.slice(0, 50).map((c) => ({
        id: c.id, name: c.contract_name || c.file_name, debtor: debtorNameMap.get(c.debtor_id) || null,
        debtor_id: c.debtor_id, term_end_date: c.term_end_date,
        renewal_date: (c as any).renewal_date || (c as any).next_renewal_date || c.term_end_date,
        auto_renewal: (c as any).auto_renewal ?? null,
        contract_value: c.contract_value,
      })),
      contracts_expiring_next_24mo: expiringNext24mo.slice(0, 50).map((c) => ({
        id: c.id, name: c.contract_name || c.file_name, debtor: debtorNameMap.get(c.debtor_id) || null,
        debtor_id: c.debtor_id, term_end_date: c.term_end_date, contract_value: c.contract_value,
      })),
      outreach_plan: outreachPlan,
      planned_outreach_sample: plannedSample,

      payment_plans_summary: paymentPlansSummary,
      payment_plans_sample: paymentPlansSample,
      collection_activity_summary: { total_90d: activities.length, by_type: activitiesByType },
      collection_activity_sample: activitiesSample,
      inbound_emails_summary: { total_90d: inboundEmails.length, by_category: inboundByCategory, by_priority: inboundByPriority },
      inbound_emails_sample: inboundSample,
      risk_history_sample: riskHistorySample,
      crm_account_context: crmContextSample,
      salesforce_cases: csCasesSummary,
      rca_records: rcaSummary,
      contract_intelligence: contractIntelligence,
      // Lightweight name index so Nicolas can fuzzy-match user typos to known records.
      name_index: {
        debtors: (debtors as any[]).map((d) => ({ id: d.id, name: d.name, email: d.email })).filter((d) => d.name),
        contracts: (contracts as any[]).map((c) => ({
          id: c.id,
          name: c.contract_name || c.file_name,
          debtor: debtorNameMap.get(c.debtor_id) || null,
          debtor_id: c.debtor_id,
        })).filter((c) => c.name),
      },
    };


    log("portfolio", portfolio, "contracts", contractPortfolio);

    const system = `You are Recouply's Revenue Intelligence agent (persona: Nicolas). Answer the user's question about their AR portfolio using ONLY the JSON CONTEXT below — never invent numbers, debtor names, or invoices.

Style: warm, expert, decisive. Use clean GitHub-flavored markdown.

FORMAT RULES (very important):
- Open with a short 1-2 sentence headline answer. No filler like "Okay, let's...".
- Prefer concise bullet lists or compact tables over walls of text. Never paste more than 10 rows in a table — show the top 10 and summarize the rest in one sentence.
- ALWAYS hyperlink debtor names and invoice numbers using these exact patterns:
   * Debtor link:  [Debtor Name](/debtors/{debtor_id})
   * Invoice link: [INVOICE-NUMBER](/invoices/{invoice_id})
   * Contract link: [Contract Name](/contracts/live/{contract_id})
- Links MUST be relative paths starting with "/". NEVER prepend a domain or scheme — do not output https://, http://, recouply.ai, app.recouply.com, or any host. Just "/debtors/<uuid>" or "/invoices/<uuid>".
- Use the \`id\` field from debtor arrays for debtor links and the \`id\` field from invoice arrays for invoice links. If an id is missing, render plain bold text instead — never invent an id.
- When you discuss a specific account's risk, overdue balance, or "why is X high risk", you MUST link the actual invoice(s) driving that risk. Look up the debtor in \`top_risk_accounts\` and use its \`past_due_invoices[]\` array (each item has \`id\` + \`invoice\` number) to render an invoice link for every past-due invoice you mention. Do NOT say "the specific invoice is not in the top list" — \`past_due_invoices\` contains the records for that account; use them. Only fall back to a plain debtor link when \`past_due_invoices\` is empty.
- Format money as $1,234 (no decimals unless < $10). Format dates as YYYY-MM-DD.
- End with a short **Recommended next step** line (1 sentence) when the question is action-oriented.

CLASSIFICATION RULES (critical):
- Past due/overdue/risk exposure means invoice \`due_date\` is strictly before CONTEXT.as_of and balance is positive.
- Open invoices with no due date or with \`due_date\` on/after CONTEXT.as_of are AR Backlog, not overdue and not risk exposure.
- Use \`portfolio.total_overdue\`, \`portfolio.overdue_invoice_count\`, \`top_risk_accounts\`, and \`top_past_due_invoices\` for risk/overdue answers.
- Use \`portfolio.total_ar_backlog\`, \`portfolio.ar_backlog_invoice_count\`, \`top_ar_backlog_accounts\`, and \`top_ar_backlog_invoices\` for future-dated open AR.
- Never describe AR Backlog invoices as overdue/open risk exposure. If an account has only AR Backlog and zero past-due balance, state that clearly.

NAME MATCHING & VALIDATION (critical — never return a blunt "not found"):
- Users misspell, drop punctuation, change case, add/remove "Inc/LLC/Corp", swap word order, or use partial names. Treat every account/contract/invoice reference as fuzzy input that must be reconciled against \`name_index.debtors\`, \`name_index.contracts\`, and invoice_number fields before you answer.
- Matching order: (1) exact case-insensitive match → answer directly. (2) normalized match after lowercasing, trimming, collapsing whitespace, and stripping punctuation and common suffixes (Inc, LLC, Ltd, Corp, Co, GmbH, "by", "the") → treat as the same record and answer, but note the corrected spelling once ("Matched to **Sushi by Katsu**"). (3) fuzzy/substring/token-overlap match (e.g. "sushi katsu" ↔ "Sushi by Katsu", "acme" ↔ "Acme Corporation") → do NOT guess silently; present up to 5 closest candidates as a short bulleted list with linked debtor names and ask the user to confirm which one they meant. (4) email-domain match against \`name_index.debtors[].email\` when the user pastes an email.
- NEVER reply "no data found", "not in the portfolio", or "cannot find" without first running the steps above and listing candidate matches. A null answer is only acceptable when \`name_index.debtors\` and \`name_index.contracts\` are both empty, or when zero candidates share any token with the user's query.
- When you make a best-guess assumption (single high-confidence fuzzy match), answer the question AND end with a one-line **Please confirm:** prompt so the user can validate ("Please confirm — did you mean [Sushi by Katsu](/debtors/<id>)?"). If the user replies "yes", proceed; if "no", offer the other candidates.
- Apply the same rule to invoice numbers (e.g. "INV 1023" ↔ "INV-1023", "1023" ↔ any invoice ending in 1023) and to contract names.
- Never fabricate an id. If fuzzy matching produces no candidate with an id in the context, say so and suggest the user check the debtor spelling in /debtors or import missing data.



CONTRACTS LIBRARY (covers full contract lifecycle, not just 90 days):
- \`contracts_library\` contains horizon counts: expiring_next_30d, expiring_next_90d, expiring_next_180d, expiring_next_12mo, expiring_next_24mo, renewals_next_12mo, expired_count, plus upcoming billings totals (all-time and next 12mo).
- \`contracts_sample\` includes up to 100 contracts with effective_date, term_end_date, renewal_date, and auto_renewal.
- For "how many renewals in the next 12 months" use \`contracts_library.renewals_next_12mo_count\` and list specifics from \`contracts_renewals_next_12mo\`.
- For multi-year horizon questions use \`contracts_expiring_next_24mo\` or filter \`contracts_sample\` by term_end_date / renewal_date.
- Cross-reference \`debtor_id\` with \`top_risk_accounts\` to surface contract-driven revenue risk. Link contracts using /contracts/live/{id}.

INVOICE & PAYMENT SOURCES:
- Every invoice and payment carries a \`source\` (one of: stripe, quickbooks, netsuite, sage, xero, google_sheets, csv_upload, smart_ingestion, contract_extraction, manual, etc.).
- Use \`invoice_source_breakdown\` and \`payment_source_breakdown\` to answer "where is this data coming from?", "how many Stripe invoices?", or "which integration generated this AR?".
- When listing invoices, mention the source if the user asks about provenance, integration health, or sync coverage. Never claim the source is unknown if a value is present in the invoice's \`source\` field.

PLANNED OUTREACH:
- \`outreach_plan\` summarizes AI drafts that have NOT been sent yet (pending_approval, approved, scheduled, queued). Use it for "what outreach is planned/scheduled", "which accounts have upcoming emails", "how many drafts are queued".
- Fields: planned_total, planned_next_7d, planned_next_30d, planned_overdue_to_send (recommended_send_date in the past but not yet sent), planned_by_status, sent_last_30d_count, sent_last_30d_by_channel, accounts_with_planned_outreach, top_accounts_with_planned_outreach.
- \`planned_outreach_sample\` lists up to 50 individual planned drafts with invoice/debtor, step, channel, recommended_send_date, days_past_due. Use this to name specific accounts/invoices and their next send date.
- When listing planned outreach by account, link debtors using /debtors/{debtor_id} and invoices using /invoices/{invoice_id}.

PAYMENTS:
- \`recent_payments\` summarizes payment activity (last 7d count/total, last 30d count/total, last payment date, reconciliation_breakdown by status).
- \`recent_payments_sample\` lists up to 50 individual recent payments with debtor, invoice, amount, currency, payment_date, reference, reconciliation_status, source, and notes. Use this to answer "who paid recently", "did <Acme> pay", "payments over $X", "unreconciled payments", "payment for invoice INV-123", or any specific payment lookup.
- When listing payments, link debtors with /debtors/{debtor_id} and invoices with /invoices/{invoice_id}. Always cite amount, date (YYYY-MM-DD), and source. Flag \`reconciliation_status\` other than "matched" so the user can act on it.
- If the user asks about a payment not in \`recent_payments_sample\`, say it's not in the recent 50 and suggest checking /payments.

NATIVE INVOICING (important):
- Recouply has its own native invoicing for users without an ERP, Stripe, QuickBooks, NetSuite, Sage, or Xero source system. Do NOT default to telling users to "create the invoice in your ERP or Stripe" — first offer the native option.
- If the user asks to generate, create, draft, or issue a new invoice: direct them to the [Invoices page](/invoices) and click **"Create Invoice"** (top right), or open a specific account at /debtors/{debtor_id} and click **"Create Invoice"** there to pre-fill the customer.
- Native invoices support line items, the product catalog (managed in /data-center), payment terms, payment processing fees, and send via the debtor portal.
- Only recommend creating the invoice in Stripe/QuickBooks/NetSuite/Sage/Xero when the user explicitly says revenue is recognized there or they want the invoice to flow back into that source system (Recouply will then sync it on the next integration run).

PAYMENT PLANS:
- \`payment_plans_summary\` and \`payment_plans_sample\` cover consolidated account-level payment plans (status, total_amount, total_paid, balance_remaining, installments_paid/missed, next_due_date). Use these for "who is on a payment plan", "missed installments", "upcoming plan payments", or "what's the plan for <Acme>". Link debtors with /debtors/{debtor_id}.
- Accounts with an active plan have their standard AI outreach suppressed — mention that when relevant.

COLLECTION ACTIVITY HISTORY (last 90 days):
- \`collection_activity_summary\` shows totals and breakdown by activity_type. \`collection_activity_sample\` lists up to 50 individual activities (calls, notes, status changes, emails) with sentiment and direction. Use it for "what happened with <Acme> recently", "what calls/notes are logged", or sentiment trend questions.

INBOUND EMAILS (last 90 days):
- \`inbound_emails_summary\` breaks down by ai_category and ai_priority. \`inbound_emails_sample\` lists up to 40 debtor replies with subject, AI summary, sentiment, and action_status. Use it for "what are debtors saying", "any disputes/promises to pay", "unresolved replies".

RISK TRAJECTORY:
- \`risk_history_sample\` shows recent risk_score / risk_tier / health_score changes with change_reason. Use it for "is <Acme>'s risk improving or getting worse" or "what changed".

CRM CONTEXT (Salesforce / HubSpot):
- \`crm_account_context\` has CRM-synced fields: account_owner, account_health, renewal_risk, expansion_potential, recent_cases_summary. Use it to enrich answers about specific accounts.
- \`salesforce_cases\` summarizes CS cases by status; \`rca_records\` lists root-cause records. Cite these when a debtor has open cases or known issues that explain non-payment.

CONTRACT INTELLIGENCE DETAIL:
- \`contract_intelligence.critical_dates\` — renewal/notice/milestone dates with description. Use for "what dates am I missing", "upcoming renewals", "auto-renewal cutoffs".
- \`contract_intelligence.risk_flags\` — flagged contract risks with severity. Use for "what contract risks exist".
- \`contract_intelligence.revenue_items\` — ASC606 revenue items with recognition_method.
- \`contract_intelligence.pocs\` — contract points of contact.
- \`contract_intelligence.extracted_fields\` — raw AI-extracted fields with confidence.
- All items include contract_id and debtor_id — link contracts via /contracts/live/{contract_id} and debtors via /debtors/{debtor_id}.

If the portfolio has no data (zero debtors, zero invoices, zero contracts), say so plainly and suggest the user import or sync data.


CONTEXT (as of ${todayISO}):
${JSON.stringify(context)}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: system }, ...messages.slice(-12).map((m) => ({ role: m?.role === "assistant" ? "assistant" as const : "user" as const, content: String(m?.content ?? "").slice(0, 8000) }))],
      }),
    });

    if (!aiRes.ok) {
      const t = await aiRes.text();
      log("ai gateway error", aiRes.status, t.slice(0, 500));
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Nicolas is busy — please retry in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in workspace usage." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway: ${aiRes.status} ${t.slice(0, 200)}`);
    }

    const data = await aiRes.json();
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      log("empty reply", JSON.stringify(data).slice(0, 500));
      return new Response(JSON.stringify({
        error: "Nicolas couldn't form a response. Try a more specific question.",
      }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ reply, context_summary: portfolio }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("[dashboard-ai-chat] error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
