import { chargeReportRefresh, reportRefreshRequestId } from "../_shared/reportCredits.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "npm:@lovable.dev/ai-gateway";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { z } from "https://esm.sh/zod@3.23.8";
import { fetchDomainContext } from "../_shared/webDomainFetch.ts";

const RequestSchema = z.object({
  debtor_id: z.string().uuid("Valid account ID is required"),
  refresh_request_id: z.string().uuid().optional(),
  domain: z.string().trim().min(3, "Enter a customer website domain").max(255),
});

const EMPLOYEE_BUCKETS = ["1-10", "11-50", "51-200", "201-1000", "1001+", "unknown"] as const;
const REVENUE_BUCKETS = ["<100K", "100K-500K", "500K-1M", "1M-10M", "10M-50M", "50M+", "unknown"] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "").trim();
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsedBody = RequestSchema.safeParse(await req.json());
    if (!parsedBody.success) {
      return new Response(
        JSON.stringify({ error: parsedBody.error.issues[0]?.message || "Invalid request payload" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { debtor_id, domain, refresh_request_id } = parsedBody.data;

    // User-scoped client enforces workspace RLS
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: debtor, error: debtorErr } = await supabase
      .from("debtors")
      .select(
        "id, user_id, organization_id, name, company_name, email, type, current_balance, total_open_balance, credit_limit, credit_limit_recommendation, payment_score, payment_risk_tier, avg_days_to_pay, max_days_past_due, open_invoices_count, disputed_invoices_count, industry, domain",
      )
      .eq("id", debtor_id)
      .single();

    if (debtorErr || !debtor) {
      return new Response(JSON.stringify({ error: "Customer account not found or access denied" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Gather live website context + internal payment/contract history in parallel
    const [domainData, invoicesRes, aiContextRes, contractsRes] = await Promise.all([
      fetchDomainContext(domain),
      supabase
        .from("invoices")
        .select("amount, amount_outstanding, status, due_date, payment_date, days_past_due, currency")
        .eq("debtor_id", debtor_id)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("debtor_ai_context")
        .select("*")
        .eq("debtor_id", debtor_id)
        .maybeSingle(),
      supabase
        .from("live_contract_imports")
        .select("id, contract_name, contract_type, effective_date, term_end_date, status")
        .eq("debtor_id", debtor_id)
        .limit(25),
    ]);

    const invoices = invoicesRes.data || [];
    const paidInvoices = invoices.filter(
      (inv) => inv.status === "Paid" || (inv.payment_date && Number(inv.amount_outstanding ?? 0) <= 0),
    );
    const openInvoices = invoices.filter((inv) => Number(inv.amount_outstanding ?? 0) > 0);
    const onTimePaid = paidInvoices.filter((inv) => {
      if (!inv.payment_date || !inv.due_date) return false;
      return new Date(inv.payment_date).getTime() <= new Date(inv.due_date).getTime();
    });
    const totalPaidVolume = paidInvoices.reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
    const avgInvoiceAmount = invoices.length > 0
      ? Math.round(invoices.reduce((sum, inv) => sum + Number(inv.amount || 0), 0) / invoices.length)
      : 0;
    const openBalance = Number(debtor.total_open_balance ?? debtor.current_balance ?? 0);

    const internalContext = {
      account_name: debtor.company_name || debtor.name,
      account_type: debtor.type,
      current_open_balance: openBalance,
      current_credit_limit: debtor.credit_limit != null ? Number(debtor.credit_limit) : null,
      payment_score: debtor.payment_score,
      payment_risk_tier: debtor.payment_risk_tier,
      avg_days_to_pay: debtor.avg_days_to_pay,
      max_days_past_due: debtor.max_days_past_due,
      open_invoices_count: debtor.open_invoices_count ?? openInvoices.length,
      disputed_invoices_count: debtor.disputed_invoices_count ?? 0,
      invoice_history: {
        total_invoices: invoices.length,
        paid_invoices: paidInvoices.length,
        on_time_paid_pct: paidInvoices.length > 0
          ? Math.round((onTimePaid.length / paidInvoices.length) * 100)
          : null,
        total_paid_volume: Math.round(totalPaidVolume),
        avg_invoice_amount: avgInvoiceAmount,
      },
      contracts_count: (contractsRes.data || []).length,
      existing_ai_context: aiContextRes.data
        ? {
            industry: aiContextRes.data.industry,
            employee_count: aiContextRes.data.employee_count,
            annual_revenue: aiContextRes.data.annual_revenue,
            financial_health_notes: aiContextRes.data.financial_health_notes,
            known_issues: aiContextRes.data.known_issues,
          }
        : null,
    };

    const instructions = `You are a commercial credit underwriter and B2B receivables risk analyst for Recouply.ai.
Assess a customer's creditworthiness and recommend an appropriate credit limit to mitigate risk on account expansions.

Combine:
1. Public company information from the customer's live website content (industry, business model, scale, headquarters, public/private status, offerings, enterprise vs SMB positioning) and widely known public facts about the company if recognizable.
2. The customer's actual payment and receivables track record inside Recouply (open balance, payment score, on-time %, historical paid volume, average invoice size, disputes, current credit limit).

Critical standards:
- Clearly distinguish estimates from verified facts. Never claim to have pulled Dun & Bradstreet (D&B), Experian, or private credit bureau data.
- For "employee_count_range", pick one of: ${EMPLOYEE_BUCKETS.join(", ")}.
- For "annual_revenue_range", pick one of: ${REVENUE_BUCKETS.join(", ")}.
- Set "recommended_credit_limit" as a realistic, rounded USD integer (e.g. multiples of 500 or 1000) calibrated to both company size/public profile AND internal payment track record. If payment history shows severe delinquency or disputes, cap or tighten the recommended limit conservatively even for larger companies. If there is no invoice history yet, size conservatively as an initial starter credit line based on company scale.
- Provide concrete, actionable expansion_guidance explaining how to structure expansion terms relative to the recommended credit limit.
- Always include a brief estimate disclaimer.`;

    const userInput = `CUSTOMER DOMAIN: ${domainData.domain}
WEBSITE FETCH STATUS: ${domainData.fetchNotes}
PAGES ANALYZED: ${domainData.pagesAnalyzed.join(", ") || "None"}

LIVE WEBSITE CONTENT:
${domainData.combinedContext || "(No direct HTML content could be retrieved.)"}

INTERNAL RECOUPLY ACCOUNT DATA:
${JSON.stringify(internalContext, null, 2)}`;

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: userInput,
      text: {
        format: {
          type: "json_schema",
          name: "customer_credit_assessment",
          strict: true,
          schema: {
            type: "object",
            properties: {
              company_profile: {
                type: "object",
                properties: {
                  company_name: { type: "string" },
                  industry: { type: "string" },
                  employee_count_range: { type: "string", enum: [...EMPLOYEE_BUCKETS] },
                  employee_estimate_detail: { type: "string" },
                  annual_revenue_range: { type: "string", enum: [...REVENUE_BUCKETS] },
                  annual_revenue_detail: { type: "string" },
                  headquarters: { type: "string" },
                  founded_year: { type: "string" },
                  ownership_type: { type: "string" },
                  business_model: { type: "string" },
                  public_summary: { type: "string" },
                },
                required: [
                  "company_name",
                  "industry",
                  "employee_count_range",
                  "employee_estimate_detail",
                  "annual_revenue_range",
                  "annual_revenue_detail",
                  "headquarters",
                  "founded_year",
                  "ownership_type",
                  "business_model",
                  "public_summary",
                ],
                additionalProperties: false,
              },
              credit_assessment: {
                type: "object",
                properties: {
                  recommended_credit_limit: { type: "number" },
                  credit_risk_rating: { type: "string", enum: ["Low", "Moderate", "Elevated", "High"] },
                  confidence: { type: "string", enum: ["High", "Medium", "Low"] },
                  recommended_payment_terms: { type: "string" },
                  rationale: { type: "string" },
                  positive_signals: { type: "array", items: { type: "string" } },
                  risk_factors: { type: "array", items: { type: "string" } },
                  expansion_guidance: { type: "string" },
                  disclaimer: { type: "string" },
                },
                required: [
                  "recommended_credit_limit",
                  "credit_risk_rating",
                  "confidence",
                  "recommended_payment_terms",
                  "rationale",
                  "positive_signals",
                  "risk_factors",
                  "expansion_guidance",
                  "disclaimer",
                ],
                additionalProperties: false,
              },
            },
            required: ["company_profile", "credit_assessment"],
            additionalProperties: false,
          },
        },
      },
    });

    let outputText = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        outputText += event.delta;
      } else if (event.type === "response.output_text.done" && !outputText) {
        outputText = event.text;
      }
    }

    if (!outputText.trim()) {
      throw new Error("AI did not return a credit assessment.");
    }

    const aiResult = JSON.parse(outputText);
    const creditsCharged = await chargeReportRefresh(authClient, debtor.user_id, user.id, reportRefreshRequestId(refresh_request_id), "AI Domain Credit Assessment");
    const rawRecommended = Number(aiResult.credit_assessment?.recommended_credit_limit ?? 0);
    const recommendedCreditLimit = Number.isFinite(rawRecommended) && rawRecommended > 0
      ? Math.round(rawRecommended)
      : 0;

    const assessedAt = new Date().toISOString();
    const assessmentRecord = {
      domain: domainData.domain,
      assessed_at: assessedAt,
      website_verified: domainData.websiteReachable,
      pages_analyzed: domainData.pagesAnalyzed,
      fetch_notes: domainData.fetchNotes,
      company_profile: aiResult.company_profile,
      credit_assessment: {
        ...aiResult.credit_assessment,
        recommended_credit_limit: recommendedCreditLimit,
      },
    };

    // Persist domain, recommended credit limit, and full assessment JSON on debtor
    const debtorUpdates: Record<string, unknown> = {
      domain: domainData.domain,
      credit_limit_recommendation: recommendedCreditLimit > 0 ? recommendedCreditLimit : debtor.credit_limit_recommendation,
      credit_assessment_data: assessmentRecord,
    };
    if (!debtor.industry && aiResult.company_profile?.industry) {
      debtorUpdates.industry = String(aiResult.company_profile.industry).slice(0, 200);
    }

    const { error: updateDebtorErr } = await supabase
      .from("debtors")
      .update(debtorUpdates)
      .eq("id", debtor_id);

    if (updateDebtorErr) {
      console.error("[assess-customer-credit] Failed to save assessment on debtor:", updateDebtorErr);
      throw new Error("Failed to save credit assessment on account.");
    }

    // Fill-only-if-empty sync into debtor_ai_context so existing manual entries are preserved
    const existingCtx = aiContextRes.data;
    const syncedFields: string[] = [];
    const ctxPayload: Record<string, unknown> = {
      debtor_id,
      user_id: debtor.user_id,
      organization_id: debtor.organization_id,
    };

    const profile = aiResult.company_profile || {};
    if (!existingCtx?.industry && profile.industry) {
      ctxPayload.industry = String(profile.industry).slice(0, 200);
      syncedFields.push("industry");
    } else if (existingCtx?.industry) {
      ctxPayload.industry = existingCtx.industry;
    }

    if (
      !existingCtx?.employee_count &&
      profile.employee_count_range &&
      profile.employee_count_range !== "unknown"
    ) {
      ctxPayload.employee_count = profile.employee_count_range;
      syncedFields.push("employee_count");
    } else if (existingCtx?.employee_count) {
      ctxPayload.employee_count = existingCtx.employee_count;
    }

    if (
      !existingCtx?.annual_revenue &&
      profile.annual_revenue_range &&
      profile.annual_revenue_range !== "unknown"
    ) {
      ctxPayload.annual_revenue = profile.annual_revenue_range;
      syncedFields.push("annual_revenue");
    } else if (existingCtx?.annual_revenue) {
      ctxPayload.annual_revenue = existingCtx.annual_revenue;
    }

    if (!existingCtx?.financial_health_notes && aiResult.credit_assessment?.rationale) {
      const noteParts = [
        `[AI Domain Assessment: ${domainData.domain}]`,
        `Risk: ${aiResult.credit_assessment.credit_risk_rating}.`,
        profile.employee_estimate_detail ? `Employees: ${profile.employee_estimate_detail}.` : "",
        profile.annual_revenue_detail ? `Revenue: ${profile.annual_revenue_detail}.` : "",
        aiResult.credit_assessment.rationale,
      ].filter(Boolean);
      ctxPayload.financial_health_notes = noteParts.join(" ").slice(0, 1000);
      syncedFields.push("financial_health_notes");
    } else if (existingCtx?.financial_health_notes) {
      ctxPayload.financial_health_notes = existingCtx.financial_health_notes;
    }

    if (syncedFields.length > 0) {
      const { error: ctxErr } = await supabase
        .from("debtor_ai_context")
        .upsert(ctxPayload, { onConflict: "debtor_id" });
      if (ctxErr) {
        console.warn("[assess-customer-credit] Non-fatal debtor_ai_context sync error:", ctxErr);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        credits_charged: creditsCharged,
        assessment: assessmentRecord,
        synced_context_fields: syncedFields,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    if (error instanceof PaymentRequiredError) {
      return new Response(
        JSON.stringify({ error: "AI workspace credits are exhausted. Top up credits to continue." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (error instanceof RateLimitError) {
      return new Response(
        JSON.stringify({ error: "AI rate limit reached. Please try again shortly." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (error instanceof GatewayError) {
      console.error("[assess-customer-credit] GatewayError:", error.code, error.httpStatus, error.ids);
      return new Response(
        JSON.stringify({ error: "AI credit assessment could not be completed right now. Please try again." }),
        { status: error.httpStatus || 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const message = error instanceof Error ? error.message : "Failed to assess customer credit";
    console.error("[assess-customer-credit] Error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});