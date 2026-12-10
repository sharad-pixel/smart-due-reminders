import "../_shared/redactConsole.ts";
import { isServiceRequest } from "../_shared/accessGuard.ts";
import { isFreshSignup } from "../_shared/newSignupGuard.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  buildWelcomeEmailContent,
  getWelcomeEmailRecipients,
  WELCOME_EMAIL_SUBJECT,
} from "../_shared/welcomeEmail.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  companyName?: string;
  userName?: string;
  userId?: string;
}

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendApiKey = Deno.env.get("RESEND_API_KEY");

  if (!resendApiKey) {
    console.error("RESEND_API_KEY is not configured");
    return jsonResponse({ error: "Email service not configured" }, 500);
  }

  try {
    const { email: rawEmail, companyName, userName, userId }: WelcomeEmailRequest = await req.json();
    const email = rawEmail?.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: "A valid new-user email is required" }, 400);
    }

    console.log("Sending welcome email to new user", { userId, hasCompany: Boolean(companyName) });

    const supabase = supabaseUrl && supabaseServiceKey
      ? createClient(supabaseUrl, supabaseServiceKey)
      : null;
    // Only the backend, or the brand-new account itself, may trigger its welcome email.
    if (!isServiceRequest(req) && (!supabase || !(await isFreshSignup(supabase, userId, email)))) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    if (supabase) {
      const baseQuery = supabase.from("profiles").select("id, welcome_email_sent_at");
      const { data: profile } = userId
        ? await baseQuery.eq("id", userId).maybeSingle()
        : await baseQuery.eq("email", email).maybeSingle();

      if (profile?.welcome_email_sent_at) {
        return jsonResponse({ success: true, skipped: true, message: "Welcome email already sent" });
      }
    }

    const { displayName, html, text } = buildWelcomeEmailContent({ userName, companyName });
    const recipients = getWelcomeEmailRecipients(email);

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Recouply.ai <notifications@send.inbound.services.recouply.ai>",
        to: recipients.to,
        ...(recipients.cc.length ? { cc: recipients.cc } : {}),
        reply_to: "sharad@recouply.ai",
        subject: WELCOME_EMAIL_SUBJECT,
        html,
        text,
      }),
    });

    const resendData = await resendResponse.json();
    if (!resendResponse.ok) {
      console.error("Welcome email provider error", { status: resendResponse.status });
      return jsonResponse({ success: false, error: "Welcome email could not be sent" }, 502);
    }

    if (supabase) {
      const updateQuery = supabase
        .from("profiles")
        .update({ welcome_email_sent_at: new Date().toISOString() });
      const { error: updateError } = userId
        ? await updateQuery.eq("id", userId)
        : await updateQuery.eq("email", email);
      if (updateError) console.error("Failed to record welcome email delivery", updateError.message);

      if (userId) {
        const { data: userProfile } = await supabase
          .from("profiles")
          .select("organization_id")
          .eq("id", userId)
          .maybeSingle();

        const { error: alertError } = await supabase.from("user_alerts").insert({
          user_id: userId,
          organization_id: userProfile?.organization_id || null,
          alert_type: "welcome",
          severity: "success",
          title: "Welcome to Recouply.ai",
          message: `Hi ${displayName}! Connect Stripe or QuickBooks, or import your accounts and invoices to start your Revenue Intelligence workflow.`,
          action_url: "/data-center",
          action_label: "Connect Invoice Data",
          is_read: false,
          is_dismissed: false,
          metadata: {
            userName: userName || null,
            companyName: companyName || null,
          },
        });
        if (alertError) console.error("Failed to create welcome alert", alertError.message);
      }
    }

    return jsonResponse({ success: true, message_id: resendData.id, support_copied: recipients.cc.length === 1 });
  } catch (error: unknown) {
    console.error("Error in send-welcome-email function", error instanceof Error ? error.message : "Unknown error");
    return jsonResponse({ success: false, error: "Welcome email could not be sent" }, 500);
  }
});
