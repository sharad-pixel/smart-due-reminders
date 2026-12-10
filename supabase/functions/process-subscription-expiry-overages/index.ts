import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { isAuthorizedCronRequest, unauthorizedResponse } from "../_shared/cronAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

// Expiry uses the same monthly credit meter, never a second direct invoice charge.
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (!(await isAuthorizedCronRequest(req))) return unauthorizedResponse(corsHeaders);
  const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  try {
    const client = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
    const { user_id, stripe_customer_id } = await req.json();
    if (!user_id && !stripe_customer_id) return respond({ error: "Account is required" }, 400);
    let query = client.from("profiles").select("id");
    query = user_id ? query.eq("id", user_id) : query.eq("stripe_customer_id", stripe_customer_id);
    const { data: profile, error: profileError } = await query.single();
    if (profileError || !profile) return respond({ error: "Account not found" }, 404);
    const { data: count, error } = await client.rpc("refresh_monthly_invoice_usage", { p_account_id: profile.id });
    if (error) throw error;
    const month = new Date().toISOString().slice(0, 7);
    const { data: usage, error: usageError } = await client.from("invoice_usage")
      .select("prepaid_credits_used, wallet_overage_credits").eq("user_id", profile.id).eq("month", month).single();
    if (usageError) throw usageError;
    return respond({ success: true, method: "platform_wallet", totalInvoices: count,
      prepaidCreditsUsed: Number(usage.prepaid_credits_used), overageCount: Number(usage.wallet_overage_credits),
      chargeAmount: Number(usage.wallet_overage_credits), billing: "monthly_wallet_overage" });
  } catch (error) {
    return respond({ error: error instanceof Error ? error.message : "Usage metering failed" }, 500);
  }
});
