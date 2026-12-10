import "../_shared/redactConsole.ts";
import { guardAdminClient, isRecouplyAdmin } from "../_shared/accessGuard.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isCircuitOpen, recordFailure, recordSuccess } from '../_shared/rateLimiting.ts';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailAttachment {
  filename: string;
  content: string; // base64
  type: string;    // mime type
}

interface SendEmailRequest {
  to: string | string[];
  from: string;
  // Preferred snake_case (matches Resend API)
  reply_to?: string;
  // Back-compat for older callers
  replyTo?: string;
  subject: string;
  html?: string;
  text?: string;
  attachments?: EmailAttachment[];
  // Marketing emails MUST honor the global unsubscribe list.
  // Transactional emails (password reset, receipts, debtor portal) ignore it.
  marketing?: boolean;
}

// Retry configuration for transient failures
const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 500;
const RESEND_SERVICE_NAME = 'resend_api';

// Sleep utility
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Exponential backoff retry wrapper
async function fetchWithRetry(
  url: string, 
  options: RequestInit, 
  retries = MAX_RETRIES
): Promise<Response> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, options);
      
      // Don't retry client errors (4xx) except 429 (rate limit)
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        return response;
      }
      
      // Retry on rate limit (429) or server errors (5xx)
      if (response.status === 429 || response.status >= 500) {
        if (attempt < retries) {
          const delay = INITIAL_DELAY_MS * Math.pow(2, attempt);
          console.log(`Resend API returned ${response.status}, retrying in ${delay}ms (attempt ${attempt + 1}/${retries + 1})`);
          await sleep(delay);
          continue;
        }
      }
      
      return response;
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < retries) {
        const delay = INITIAL_DELAY_MS * Math.pow(2, attempt);
        console.log(`Network error, retrying in ${delay}ms (attempt ${attempt + 1}/${retries + 1}):`, error);
        await sleep(delay);
      }
    }
  }
  
  throw lastError || new Error("Max retries exceeded");
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Only allow POST
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // --- Authentication: require a valid user JWT or service_role key ---
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const token = authHeader.replace("Bearer ", "");

  // Allow service_role key directly (used by internal edge functions)
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const isServiceRole = serviceRoleKey && token === serviceRoleKey;

  if (!isServiceRole) {
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser(token);
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    // Direct calls from the app are limited to Recouply platform admins.
    if (!(await isRecouplyAdmin(guardAdminClient(), user.id))) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  }

  // Check circuit breaker before attempting to send
  if (isCircuitOpen(RESEND_SERVICE_NAME)) {
    console.warn('[SEND-EMAIL] Circuit breaker open for Resend API');
    return new Response(
      JSON.stringify({ 
        error: "Email service temporarily unavailable",
        code: "SERVICE_UNAVAILABLE",
        retry_after: 30 
      }),
      {
        status: 503,
        headers: { 
          ...corsHeaders, 
          "Content-Type": "application/json",
          "Retry-After": "30"
        },
      }
    );
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    console.error("RESEND_API_KEY is not configured");
    return new Response(
      JSON.stringify({ error: "Email service not configured" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  let payload: SendEmailRequest;

  try {
    payload = await req.json();
  } catch (err) {
    console.error("Failed to parse JSON payload", err);
    return new Response(
      JSON.stringify({ error: "Invalid JSON payload" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Validate required fields
  if (!payload.to || !payload.from || !payload.subject) {
    return new Response(
      JSON.stringify({ error: "Missing required fields: to, from, subject" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Normalize `to` to array and filter valid emails
  const toAddresses = (Array.isArray(payload.to) ? payload.to : [payload.to])
    .filter(email => email && email.includes("@"));

  if (toAddresses.length === 0) {
    return new Response(
      JSON.stringify({ error: "No valid email addresses provided" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Filter out unsubscribed recipients for marketing emails
  let filteredAddresses = toAddresses;
  if (payload.marketing) {
    try {
      const adminClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );
      const lower = toAddresses.map(e => e.toLowerCase());
      const { data: unsub } = await adminClient
        .from("email_unsubscribes")
        .select("email")
        .in("email", lower);
      const blocked = new Set((unsub || []).map((u: any) => String(u.email).toLowerCase()));
      filteredAddresses = toAddresses.filter(e => !blocked.has(e.toLowerCase()));
      if (filteredAddresses.length === 0) {
        console.log("[SEND-EMAIL] All recipients are unsubscribed, skipping send", { toAddresses });
        return new Response(
          JSON.stringify({ status: "skipped", reason: "unsubscribed", skipped: toAddresses }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } catch (err) {
      console.error("[SEND-EMAIL] Unsubscribe filter error (proceeding):", err);
    }
  }

  // Sanitize subject - Resend doesn't allow newlines in subject
  const sanitizedSubject = payload.subject
    .replace(/[\r\n]+/g, ' ')  // Replace newlines with space
    .replace(/\s+/g, ' ')       // Collapse multiple spaces
    .trim()
    .substring(0, 200);         // Limit length

  // Build Resend API payload
  const resendPayload: Record<string, unknown> = {
    from: payload.from,
    to: filteredAddresses,
    subject: sanitizedSubject,
  };

  if (payload.html) {
    resendPayload.html = payload.html;
  }

  if (payload.text) {
    resendPayload.text = payload.text;
  }

  const resolvedReplyTo = payload.reply_to || payload.replyTo || "support@inbound.services.recouply.ai";
  resendPayload.reply_to = resolvedReplyTo;

  if (payload.attachments && payload.attachments.length > 0) {
    resendPayload.attachments = payload.attachments.map((att) => ({
      filename: att.filename,
      content: att.content,
      content_type: att.type,
    }));
  }

  console.log("Sending email via Resend", {
    to: filteredAddresses,
    from: payload.from,
    reply_to: payload.reply_to || '(not set)',
    subject: payload.subject,
    hasHtml: !!payload.html,
    hasText: !!payload.text,
    attachmentCount: payload.attachments?.length ?? 0,
  });

  const startTime = Date.now();

  try {
    const resendResponse = await fetchWithRetry("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(resendPayload),
    });

    const resendData = await resendResponse.json();
    const duration = Date.now() - startTime;

    if (!resendResponse.ok) {
      console.error("Resend API error", { status: resendResponse.status, data: resendData, duration });
      
      // Record failure for circuit breaker (5xx errors or rate limits)
      if (resendResponse.status >= 500 || resendResponse.status === 429) {
        recordFailure(RESEND_SERVICE_NAME);
      }

      const isPermanentValidation = resendResponse.status === 422 || resendResponse.status === 400;
      
      return new Response(
        JSON.stringify({ 
          error: resendData?.message || "Failed to send email", 
          details: resendData,
          code: isPermanentValidation ? "VALIDATION_ERROR" : "SEND_FAILED",
          permanent: isPermanentValidation,
        }),
        {
          status: isPermanentValidation ? resendResponse.status : 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Record success - helps circuit breaker recover
    recordSuccess(RESEND_SERVICE_NAME);
    
    console.log("Email sent successfully", { messageId: resendData.id, duration });

    return new Response(
      JSON.stringify({
        status: "sent",
        message_id: resendData.id,
        duration_ms: duration,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    const duration = Date.now() - startTime;
    console.error("Error calling Resend API", { error: err, duration });
    
    // Record failure for circuit breaker
    recordFailure(RESEND_SERVICE_NAME);
    
    return new Response(
      JSON.stringify({ 
        error: "Failed to send email after retries",
        code: "SEND_ERROR",
        retry_after: 60
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
