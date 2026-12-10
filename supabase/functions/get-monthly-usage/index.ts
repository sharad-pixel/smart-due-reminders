import { createClient } from "npm:@supabase/supabase-js@2";
import { OVERAGE_CREDIT_RATE } from "../_shared/creditAllocation.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-support-impersonate-account",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[GET-MONTHLY-USAGE] ${step}${detailsStr}`);
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    logStep("User authenticated", { userId: user.id });

    // Demo account: unlimited, never over limit, no overage charges.
    if ((user.email || '').toLowerCase() === 'demo@recouply.ai') {
      const now = new Date();
      const currentMonth = now.toISOString().slice(0, 7);
      return new Response(JSON.stringify({
        month: currentMonth,
        included_allowance: 999999,
        included_invoices_used: 0,
        overage_invoices: 0,
        overage_charges_total: 0,
        total_invoices_used: 0,
        remaining_quota: 999999,
        is_over_limit: false,
        plan_name: 'demo',
        overage_rate: 0,
        is_team_member: false,
        billing_mode: 'demo_unlimited',
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 });
    }

    // Resolve effective account ID — honor support impersonation header
    // when the caller is a verified Recouply admin with an active grant.
    const impersonateHeader = req.headers.get("x-support-impersonate-account");
    let accountId: string | null = null;
    let isTeamMember = false;
    let isSupportImpersonating = false;

    if (impersonateHeader) {
      const { data: validated } = await supabaseClient
        .rpc('validate_support_impersonation', { p_target_account_id: impersonateHeader });
      if (validated) {
        accountId = validated as string;
        isSupportImpersonating = true;
        logStep("Support impersonation validated", { accountId });
      } else {
        logStep("Support impersonation rejected", { requested: impersonateHeader });
      }
    }

    if (!accountId) {
      const { data: effectiveAccountId, error: effectiveError } = await supabaseClient
        .rpc('get_effective_account_id', { p_user_id: user.id });
      if (effectiveError) {
        logStep("Error getting effective account, using user ID", { error: effectiveError.message });
      }
      accountId = (effectiveAccountId as string) || user.id;
      isTeamMember = accountId !== user.id;
    }

    logStep("Effective account determined", { accountId, isTeamMember, isSupportImpersonating });

    // Get current month in YYYY-MM format
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    logStep("Checking usage for month", { month: currentMonth });

    // Get account owner's profile and plan (use effective account ID)
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('plan_id, plan_type, subscription_status, invoice_limit, admin_override')
      .eq('id', accountId)
      .single();

    if (profileError) {
      throw new Error("Account profile not found");
    }

    // Check for admin override - use profile.invoice_limit directly if set
    const hasAdminOverride = profile?.admin_override === true;
    logStep("Profile loaded", { 
      hasAdminOverride, 
      profileInvoiceLimit: profile?.invoice_limit,
      planType: profile?.plan_type 
    });

    let plan;
    const OVERAGE_RATE = 1.99; // $1.99 per invoice overage
    
    // If admin override is active and profile has invoice_limit, use that directly
    if (hasAdminOverride && profile?.invoice_limit) {
      plan = {
        name: profile.plan_type || 'custom',
        invoice_limit: profile.invoice_limit,
        overage_amount: OVERAGE_RATE
      };
      logStep("Using admin override invoice limit", { limit: plan.invoice_limit });
    } else {
      // Try to get plan by plan_id first, fall back to plan_type
      if (profile?.plan_id) {
        const { data: planData, error: planError } = await supabaseClient
          .from('plans')
          .select('*')
          .eq('id', profile.plan_id)
          .single();
        
        if (!planError && planData) {
          plan = planData;
        }
      }
      
      // Fallback: look up by plan_type if plan_id didn't work
      if (!plan && profile?.plan_type) {
        const { data: planData, error: planError } = await supabaseClient
          .from('plans')
          .select('*')
          .eq('name', profile.plan_type)
          .single();
        
        if (!planError && planData) {
          plan = planData;
        }
      }

      // Fallback to hardcoded plan limits if no database plan found
      if (!plan) {
        const planTypeLimits: Record<string, number> = {
          // Monthly credit allotments (2 credits per invoice); mirrors PLAN_CONFIGS.
          'free': 5,
          'launch': 50,
          'solo_pro': 25,
          'starter': 150,
          'growth': 500,
          'professional': 1500,
          'pro': 1500,
          'enterprise': 999999
        };
        
        const planType = profile?.plan_type || 'free';
        plan = {
          name: planType,
          invoice_limit: planTypeLimits[planType] ?? 5,
          overage_amount: OVERAGE_RATE
        };
        
        logStep("Using fallback plan limits", { planName: plan.name, limit: plan.invoice_limit });
      } else {
        // Override overage amount to always use $1.99
        plan.overage_amount = OVERAGE_RATE;
        logStep("Plan loaded from database", { planName: plan.name, limit: plan.invoice_limit });
      }
    }

    // The database ledger preserves invoices settled during this UTC month.
    const { data: monthlyCount, error: meterError } = await supabaseClient
      .rpc('refresh_monthly_invoice_usage', { p_account_id: accountId });
    if (meterError) throw new Error(`Invoice metering failed: ${meterError.message}`);
    const { count: openingCount, error: openingError } = await supabaseClient
      .from('invoice_usage_entries').select('id', { count: 'exact', head: true })
      .eq('account_id', accountId).eq('month', currentMonth).eq('entry_reason', 'opening_snapshot');
    if (openingError) throw openingError;
    const actualInvoiceCount = Number(monthlyCount ?? 0);
    const CREDITS_PER_INVOICE = 2;
    const CREDITS_PER_LIVE_CONTRACT = 5;
    const actualInvoicesUsed = actualInvoiceCount * CREDITS_PER_INVOICE;

    // Count active Live Contracts and allocate 5 credits/month per contract
    // on top of the plan's base credit allotment.
    let activeLiveContracts = 0;
    try {
      const { count: lcCount } = await supabaseClient
        .from('live_contract_imports')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', accountId)
        .not('status', 'in', '("archived","rejected","deleted","duplicate")');
      activeLiveContracts = lcCount || 0;
    } catch (e) {
      logStep('Live contract count failed (non-fatal)', { error: (e as Error).message });
    }
    const liveContractCreditBoost = 0; // DEPRECATED: contracts now use credits instead of adding them

    const baseAllowance = Number((hasAdminOverride ? plan.invoice_limit : (plan.credit_allotment ?? plan.invoice_limit)) || 0);
    const { data: allocation, error: allocationError } = await supabaseClient
      .from('invoice_usage').select('credit_allowance, included_invoices_used, prepaid_credits_used, wallet_overage_credits, live_contract_count, live_contract_credits')
      .eq('user_id', accountId).eq('month', currentMonth).single();
    if (allocationError) throw allocationError;
    const { data: wallet, error: walletError } = await supabaseClient
      .from('asc606_credit_wallets').select('balance_credits').eq('account_id', accountId).maybeSingle();
    if (walletError) throw walletError;
    const includedAllowance = Number(allocation.credit_allowance ?? baseAllowance);
    // Term ledger: contracts active at term start or added during it; archived/voided excluded.
    const termLiveContracts = Number(allocation.live_contract_count ?? 0);
    const liveContractCredits = termLiveContracts * CREDITS_PER_LIVE_CONTRACT;
    const { data: services, error: servicesError } = await supabaseClient.rpc('monthly_platform_service_usage', { p_account_id: accountId, p_month: currentMonth });
    if (servicesError) throw servicesError;
    const serviceCreditsUsed = Number(services?.credits_used ?? 0);
    const serviceIncludedUsed = Number(services?.included_used ?? 0);
    const totalCreditsUsed = actualInvoicesUsed + liveContractCredits + serviceCreditsUsed;

    // Overage = total credits beyond plan allowance (high water mark model)
    const invoiceIncludedUsed = Number(allocation.included_invoices_used ?? 0);
    const includedInvoicesUsed = invoiceIncludedUsed + serviceIncludedUsed;
    const prepaidCreditsUsed = Number(allocation.prepaid_credits_used ?? 0) + Number(services?.prepaid_used ?? 0);
    const overageInvoices = Number(allocation.wallet_overage_credits ?? 0) + Number(services?.overage_used ?? 0);
    const remaining = Math.max(0, includedAllowance - includedInvoicesUsed);
    const isOverLimit = overageInvoices > 0;
    // Overage is priced per credit at $1.00 on-demand (matches CREDIT_PRICING.overagePerCredit).
    const OVERAGE_PER_CREDIT = OVERAGE_CREDIT_RATE;
    const overageChargesTotal = overageInvoices * OVERAGE_PER_CREDIT;

    logStep("Active credit usage v3 (with live contract allocation)", {
      activeInvoiceCount: actualInvoiceCount,
      creditsUsed: actualInvoicesUsed,
      baseAllowance,
      activeLiveContracts,
      liveContractCreditBoost,
      includedAllowance,
      overageInvoices,
    });

    return new Response(JSON.stringify({
      month: currentMonth,
      included_allowance: includedAllowance,
      base_credit_allowance: baseAllowance,
      live_contract_credit_boost: liveContractCreditBoost,
      active_live_contracts: termLiveContracts,
      live_contract_credits: liveContractCredits,
      invoice_credits: actualInvoicesUsed,
      service_credits: serviceCreditsUsed,
      service_included_credits: serviceIncludedUsed,
      invoice_included_credits: invoiceIncludedUsed,
      total_credits_used: totalCreditsUsed,
      credits_per_live_contract: CREDITS_PER_LIVE_CONTRACT,
      included_invoices_used: includedInvoicesUsed,
      overage_invoices: overageInvoices,
      overage_charges_total: overageChargesTotal,
      prepaid_credits_used: prepaidCreditsUsed,
      wallet_balance: Number(wallet?.balance_credits ?? 0),
      total_invoices_used: totalCreditsUsed,
      monthly_invoice_count: actualInvoiceCount,
      opening_invoice_count: openingCount ?? 0,
      added_invoice_count: actualInvoiceCount - (openingCount ?? 0),
      credits_per_invoice: CREDITS_PER_INVOICE,
      cost_per_credit: plan.monthly_price && baseAllowance > 0 ? Math.round((Number(plan.monthly_price) / baseAllowance) * 100) / 100 : null,
      metering_basis: 'distinct_monthly_invoices',
      remaining_quota: remaining,
      is_over_limit: isOverLimit,
      plan_name: plan.name,
      overage_rate: OVERAGE_PER_CREDIT,
      unit: 'credits',
      is_team_member: isTeamMember
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
