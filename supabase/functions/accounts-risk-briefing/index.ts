import { chargeReportRefresh, reportRefreshRequestId } from "../_shared/reportCredits.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "npm:@lovable.dev/ai-gateway";
import type {} from "../_shared/ai-gateway/models.d.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: { user } } = await admin.auth.getUser(auth.replace("Bearer ", "").trim());
    if (!user) return json({ error: "Unauthorized" }, 401);

    const { refresh_request_id } = await req.json().catch(() => ({}));
    const refreshId = reportRefreshRequestId(refresh_request_id);

    // User-scoped client so RLS limits data to what the caller can see
    const db = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: auth } },
      auth: { persistSession: false },
    });
    const { data: eff } = await db.rpc("get_effective_account_id", { p_user_id: user.id });
    const accountId = (eff as string) || user.id;

    const { data: rows, error } = await db
      .from("debtors")
      .select("company_name, name, total_open_balance, payment_score, max_days_past_due, avg_days_to_pay, credit_limit, open_invoices_count, email_status, industry")
      .eq("user_id", accountId)
      .eq("is_archived", false)
      .gt("total_open_balance", 0)
      .order("total_open_balance", { ascending: false })
      .limit(2000);
    if (error) throw error;
    const list = rows || [];
    if (list.length === 0) return json({ error: "No accounts with open balances to assess yet." }, 400);

    const tier = (s: number | null) => { const v = s ?? 50; return v <= 30 ? "low" : v <= 55 ? "moderate" : v <= 75 ? "elevated" : "high"; };
    const total = list.reduce((s, r) => s + Number(r.total_open_balance || 0), 0);
    const tiers: Record<string, { count: number; balance: number }> = {};
    const dpd = { current: 0, "1-30": 0, "31-60": 0, "61-90": 0, "90+": 0 } as Record<string, number>;
    let overLimit = 0;
    for (const r of list) {
      const b = Number(r.total_open_balance || 0);
      const t = tier(r.payment_score);
      (tiers[t] ||= { count: 0, balance: 0 }).count++;
      tiers[t].balance += b;
      const d = r.max_days_past_due || 0;
      dpd[d <= 0 ? "current" : d <= 30 ? "1-30" : d <= 60 ? "31-60" : d <= 90 ? "61-90" : "90+"] += b;
      if (r.credit_limit && b > Number(r.credit_limit)) overLimit++;
    }
    const top = list.slice(0, 25).map((r) => ({
      account: r.company_name || r.name,
      balance: Math.round(Number(r.total_open_balance)),
      risk_score: r.payment_score,
      max_days_past_due: r.max_days_past_due,
      avg_days_to_pay: r.avg_days_to_pay,
      credit_limit: r.credit_limit,
      open_invoices: r.open_invoices_count,
      email_status: r.email_status,
      industry: r.industry,
    }));
    const facts = { total_open_balance: Math.round(total), accounts_with_balance: list.length, tiers, balance_by_days_past_due: dpd, accounts_over_credit_limit: overLimit, top_accounts_by_balance: top };

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `You are a revenue risk analyst for Recouply.ai. Write a short risk briefing for a finance team about their customer portfolio.
Use only the facts provided; never invent numbers or accounts. Risk score is 0-100 where higher means riskier. Focus on concentration risk, aging deterioration, credit limit breaches and unreachable contacts.
Each action must be specific (name the account when relevant) and doable in Recouply: adjust outreach, set a payment plan, review credit limit, fix contact, escalate.`,
      input: `Portfolio facts:\n${JSON.stringify(facts)}`,
      text: {
        format: {
          type: "json_schema",
          name: "portfolio_risk_briefing",
          strict: true,
          schema: {
            type: "object",
            properties: {
              headline: { type: "string" },
              overall_risk: { type: "string", enum: ["Low", "Moderate", "Elevated", "High"] },
              summary: { type: "string" },
              watchlist: {
                type: "array",
                items: {
                  type: "object",
                  properties: { account: { type: "string" }, why: { type: "string" } },
                  required: ["account", "why"],
                  additionalProperties: false,
                },
              },
              actions: {
                type: "array",
                items: {
                  type: "object",
                  properties: { action: { type: "string" }, priority: { type: "string", enum: ["High", "Medium", "Low"] } },
                  required: ["action", "priority"],
                  additionalProperties: false,
                },
              },
            },
            required: ["headline", "overall_risk", "summary", "watchlist", "actions"],
            additionalProperties: false,
          },
        },
      },
    });
    let out = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") out += ev.delta;
      else if (ev.type === "response.output_text.done" && !out) out = ev.text;
    }
    if (!out.trim()) return json({ error: "The AI briefing came back empty. Please try again." }, 502);
    const briefing = JSON.parse(out);
    const creditsCharged = await chargeReportRefresh(admin, accountId, user.id, refreshId, "Portfolio Risk Briefing");
    return json({ briefing, credits_charged: creditsCharged, generated_at: new Date().toISOString() });
  } catch (e) {
    if (e instanceof PaymentRequiredError) return json({ error: "AI credits are used up. Add credits to run the briefing." }, 402);
    if (e instanceof RateLimitError) return json({ error: "Too many AI requests right now. Try again in a minute." }, 429);
    if (e instanceof GatewayError) { console.error("gateway", e.code, e.ids); return json({ error: "The AI briefing is unavailable right now." }, 502); }
    console.error(e);
    return json({ error: "Could not build the risk briefing." }, 500);
  }
});
