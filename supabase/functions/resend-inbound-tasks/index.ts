import "../_shared/redactConsole.ts";
// supabase/functions/resend-inbound-tasks/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Webhook } from "https://esm.sh/svix@1.15.0";
import { isTrustedInboundRequest } from "../_shared/inboundAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// --- Types ------------------------------------------------------------------

interface ResendRecipient {
  email?: string;
  address?: string;
  name?: string;
}

interface ResendAttachment {
  filename: string;
  content: string;
  type: string;
  size?: number;
}

interface ResendEmailData {
  to?: (string | ResendRecipient)[];
  from?: string | ResendRecipient | (string | ResendRecipient)[];
  subject?: string;
  text?: string;
  html?: string;
  raw?: string;
  headers?: Record<string, string>;
  attachments?: ResendAttachment[];
  email_id?: string;
  message_id?: string;
  created_at?: string;
  cc?: (string | ResendRecipient)[];
  bcc?: (string | ResendRecipient)[];
}

interface ResendWebhookPayload {
  type?: string;
  created_at?: string;
  data?: ResendEmailData;
  // Also support direct payload format
  to?: (string | ResendRecipient)[];
  from?: string | ResendRecipient | (string | ResendRecipient)[];
  subject?: string;
  text?: string;
  html?: string;
  raw?: string;
  headers?: Record<string, string>;
  attachments?: ResendAttachment[];
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function extractEmailAddress(recipient: string | ResendRecipient | undefined): string | null {
  if (!recipient) return null;
  if (typeof recipient === "string") return recipient.toLowerCase();
  return (recipient.address || recipient.email || "").toLowerCase() || null;
}

function extractEmailName(recipient: string | ResendRecipient | undefined): string | null {
  if (!recipient || typeof recipient === "string") return null;
  return recipient.name || null;
}

function getFirstToEmail(toArray: (string | ResendRecipient)[] | undefined): string | null {
  if (!toArray || toArray.length === 0) return null;
  return extractEmailAddress(toArray[0]);
}

function getFromEmail(from: string | ResendRecipient | (string | ResendRecipient)[] | undefined): string | null {
  if (!from) return null;
  if (Array.isArray(from)) return from.length > 0 ? extractEmailAddress(from[0]) : null;
  return extractEmailAddress(from);
}

function getFromName(from: string | ResendRecipient | (string | ResendRecipient)[] | undefined): string | null {
  if (!from) return null;
  if (Array.isArray(from)) return from.length > 0 ? extractEmailName(from[0]) : null;
  return extractEmailName(from);
}

function toEmailArray(arr: (string | ResendRecipient)[] | undefined): string[] {
  if (!arr) return [];
  return arr.map(r => extractEmailAddress(r)).filter(Boolean) as string[];
}

// ---------------------------------------------------------------------------

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Get raw body for signature verification
  const rawBody = await req.text();
  let rawPayload: ResendWebhookPayload;

  try {
    rawPayload = JSON.parse(rawBody);
  } catch (err) {
    console.error("Failed to parse JSON payload", err);
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Backend handoff/replay is service-authenticated; external calls require Svix.
  const trustedInternal = isTrustedInboundRequest(
    req.headers.get("authorization"),
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  );
  if (!trustedInternal) {
  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    console.warn("Rejecting inbound webhook: missing Svix headers");
    return new Response(JSON.stringify({ error: "Missing webhook signature" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const webhookSecret = Deno.env.get("RESEND_WEBHOOK_SECRET");
  if (!webhookSecret) {
    console.error("RESEND_WEBHOOK_SECRET not configured");
    return new Response(JSON.stringify({ error: "Webhook secret not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const wh = new Webhook(webhookSecret);
    wh.verify(rawBody, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
    console.log("Webhook signature verified successfully");
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return new Response(JSON.stringify({ error: "Invalid webhook signature" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  }
  const eventType = rawPayload.type || "direct";
  console.log("Received webhook payload type:", eventType);

  if (rawPayload.type && rawPayload.type !== "email.received") {
    console.log(`Ignoring non-inbound event type: ${rawPayload.type}`);
    return new Response(JSON.stringify({ status: "ignored", event_type: rawPayload.type }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Handle both wrapped webhook format and direct format
  const emailData: ResendEmailData = rawPayload.data || rawPayload;

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error("Missing Supabase env vars");
    return new Response(JSON.stringify({ error: "Missing Supabase configuration" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const toEmail = getFirstToEmail(emailData.to);
  const fromEmail = getFromEmail(emailData.from);
  const fromName = getFromName(emailData.from);

  if (!toEmail) {
    console.error("No 'to' address in payload", rawPayload);
    return new Response(JSON.stringify({ error: "Missing 'to' address" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  console.log("Inbound email from:", fromEmail, "to:", toEmail, "subject:", emailData.subject);

  const [localPart] = toEmail.split("@");
  let invoiceId: string | null = null;
  let debtorId: string | null = null;
  let userId: string | null = null;
  let routedTo: "invoice" | "debtor" | "generic" = "generic";

  // Parse routing from email address
  if (localPart.startsWith("invoice+")) {
    const maybeId = localPart.slice("invoice+".length);
    if (UUID_REGEX.test(maybeId)) {
      invoiceId = maybeId;
      routedTo = "invoice";
      console.log("Routed to invoice:", invoiceId);
    }
  } else if (localPart.startsWith("debtor+")) {
    const maybeId = localPart.slice("debtor+".length);
    if (UUID_REGEX.test(maybeId)) {
      debtorId = maybeId;
      routedTo = "debtor";
      console.log("Routed to debtor:", debtorId);
    }
  }

  // Look up user_id from invoice or debtor
  if (invoiceId) {
    const { data: invoice } = await supabase
      .from("invoices")
      .select("user_id, debtor_id")
      .eq("id", invoiceId)
      .single();
    
    if (invoice) {
      userId = invoice.user_id;
      debtorId = debtorId || invoice.debtor_id;
      console.log("Found user from invoice:", userId);
    }
  } else if (debtorId) {
    const { data: debtor } = await supabase
      .from("debtors")
      .select("user_id")
      .eq("id", debtorId)
      .single();
    
    if (debtor) {
      userId = debtor.user_id;
      console.log("Found user from debtor:", userId);
    }
  }

  if (!userId) {
    console.error("Could not determine user_id for inbound email");
    return new Response(JSON.stringify({ error: "Could not route email to user" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let existingInboundEmail: {
    id: string;
    status: string;
    ai_summary: string | null;
    ai_processed_at: string | null;
  } | null = null;

  if (emailData.email_id) {
    const { data } = await supabase
      .from("inbound_emails")
      .select("id, status, ai_summary, ai_processed_at")
      .eq("email_id", emailData.email_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    existingInboundEmail = data;
  }

  if (!existingInboundEmail && emailData.message_id) {
    const { data } = await supabase
      .from("inbound_emails")
      .select("id, status, ai_summary, ai_processed_at")
      .eq("message_id", emailData.message_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    existingInboundEmail = data;
  }

  if (existingInboundEmail) {
    console.log("Duplicate inbound email detected, reusing existing row:", existingInboundEmail.id);

    if (!existingInboundEmail.ai_summary && ["received", "linked"].includes(existingInboundEmail.status)) {
      try {
        const { error: aiError } = await supabase.functions.invoke("process-inbound-ai", {
          body: { email_id: existingInboundEmail.id },
        });

        if (aiError) {
          console.warn("AI processing retry for duplicate inbound email failed:", aiError);
        }
      } catch (err) {
        console.warn("Failed to retry AI processing for duplicate inbound email:", err);
      }
    }

    return new Response(
      JSON.stringify({
        status: "ok",
        email_id: existingInboundEmail.id,
        routed_to: routedTo,
        user_id: userId,
        duplicate: true,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  // Fetch full email content from Resend API if body is not in webhook
  let textBody = emailData.text || null;
  let htmlBody = emailData.html || null;

  if (!textBody && !htmlBody && emailData.email_id) {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (resendApiKey) {
      try {
        console.log("Fetching full email from Resend Receiving API:", emailData.email_id);
        // Use the Receiving API endpoint to get inbound email content
        const response = await fetch(`https://api.resend.com/emails/receiving/${emailData.email_id}`, {
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
          },
        });
        if (response.ok) {
          const fullEmail = await response.json();
          textBody = fullEmail.text || null;
          htmlBody = fullEmail.html || null;
          console.log("Fetched email body from Resend Receiving API, text length:", textBody?.length || 0, "html length:", htmlBody?.length || 0);
        } else {
          const errorText = await response.text();
          console.warn("Failed to fetch email from Resend Receiving API:", response.status, errorText);
        }
      } catch (err) {
        console.warn("Error fetching email from Resend Receiving API:", err);
      }
    }
  }

  // Insert into inbound_emails table (unique constraint on email_id prevents duplicates)
  const { data, error } = await supabase
    .from("inbound_emails")
    .insert([
      {
        user_id: userId,
        event_type: rawPayload.type || "email.received",
        raw_payload: rawPayload,
        from_email: fromEmail || "",
        from_name: fromName,
        to_emails: toEmailArray(emailData.to),
        cc_emails: toEmailArray(emailData.cc),
        bcc_emails: toEmailArray(emailData.bcc),
        subject: emailData.subject || "(No Subject)",
        text_body: textBody,
        html_body: htmlBody,
        message_id: emailData.message_id || `msg-${Date.now()}`,
        email_id: emailData.email_id || null,
        debtor_id: debtorId,
        invoice_id: invoiceId,
        status: "received",
      },
    ])
    .select("id")
    .single();

  if (error) {
    // Handle unique constraint violation (duplicate email_id) gracefully
    if (error.code === '23505' && error.message?.includes('email_id')) {
      console.log("Duplicate email_id detected via unique constraint, skipping:", emailData.email_id);
      return new Response(
        JSON.stringify({ status: "ok", duplicate: true, email_id: emailData.email_id }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    console.error("Error inserting inbound email:", error);
    return new Response(JSON.stringify({ error: "Failed to store email", details: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const emailId = data.id as string;
  console.log("Inbound email stored with ID:", emailId);

  // Trigger AI processing
  try {
    const { error: aiError } = await supabase.functions.invoke("process-inbound-ai", {
      body: { email_id: emailId },
    });
    if (aiError) {
      console.warn("AI processing call failed:", aiError);
    } else {
      console.log("AI processing triggered for email:", emailId);
    }
  } catch (err) {
    console.warn("Failed to trigger AI processing:", err);
  }

  return new Response(
    JSON.stringify({
      status: "ok",
      email_id: emailId,
      routed_to: routedTo,
      user_id: userId,
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    },
  );
});
