import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization) return respond({ error: "Authentication required" }, 401);
    // Use the caller's session: RLS and the RPC enforce effective-account access.
    const client = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
      global: { headers: { Authorization: authorization } }, auth: { persistSession: false },
    });
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) return respond({ error: "Authentication required" }, 401);
    if (user.email?.toLowerCase() === "demo@recouply.ai") return respond({ success: true, counted: false });
    const { invoice_id } = await req.json();
    if (typeof invoice_id !== "string") return respond({ error: "invoice_id is required" }, 400);
    const { data: invoice, error: invoiceError } = await client.from("invoices")
      .select("user_id").eq("id", invoice_id).maybeSingle();
    if (invoiceError || !invoice) return respond({ error: "Invoice not found" }, 404);
    const { data: count, error } = await client.rpc("get_invoice_usage_month", { p_account_id: invoice.user_id });
    if (error) throw error;
    // No per-call increments or Stripe charges: invoice/month uniqueness makes retries safe.
    return respond({ success: true, monthly_invoice_count: count, total_used: Number(count ?? 0) * 2 });
  } catch (error) {
    return respond({ error: error instanceof Error ? error.message : "Usage tracking failed" }, 500);
  }
});
