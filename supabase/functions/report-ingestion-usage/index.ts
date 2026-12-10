import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: unknown) => {
  const d = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[REPORT-INGESTION-USAGE] ${step}${d}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    logStep("User authenticated", { userId: user.id });

    // Get effective account ID
    const { data: effectiveAccountId } = await supabase
      .rpc("get_effective_account_id", { p_user_id: user.id });
    const accountId = effectiveAccountId || user.id;

    // Parse optional quantity early — applies to both credits and Stripe paths
    let quantity = 1;
    let referenceId: string | null = null;
    try {
      if (req.headers.get("content-type")?.includes("application/json")) {
        const body = await req.json();
        const q = Number(body?.quantity);
        if (Number.isFinite(q) && q >= 1) quantity = Math.floor(q);
        if (typeof body?.reference_id === "string") referenceId = body.reference_id;
      }
    } catch (_e) { /* keep defaults */ }

    // A failed wallet debit must never bypass credits or disabled overages via Stripe.
    const { data: consumed, error: rpcErr } = await supabase.rpc("consume_platform_credits", {
      _account_id: accountId, _amount: quantity, _service: "smart_ingestion",
      _reference_id: referenceId, _user_id: user.id,
      _note: `Smart Ingestion · ${quantity} page${quantity === 1 ? "" : "s"}`,
    });
    if (rpcErr) throw rpcErr;
    return new Response(JSON.stringify({ success: true, reported: true, billed_via: "platform_wallet", quantity, ...(consumed as object ?? {}) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
