import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { authenticateCronOrUser, unauthorizedResponse } from "../_shared/cronAuth.ts";

/**
 * AI PROCESSING FOR INBOUND EMAILS
 * 
 * Processes unprocessed inbound emails and:
 * 1. Detects if sender is a team member (internal communication)
 * 2. Generates AI summary (1-3 sentences)
 * 3. Extracts actionable tasks with structured data
 * 4. Creates tasks in collection_tasks table
 * 
 * Can be triggered:
 * - Via cron (scheduled)
 * - Via manual API call
 * - Via event trigger after email insertion
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ACTION_TYPES = [
  "W9_REQUEST",
  "PAYMENT_PLAN_REQUEST",
  "DISPUTE_CHARGES",
  "DISPUTE_PO",
  "NEEDS_CALLBACK",
  "PROMISE_TO_PAY",
  "WRONG_CUSTOMER",
  "INVOICE_COPY_REQUEST",
  "PAYMENT_CONFIRMATION",
  "GENERAL_INQUIRY",
  "OTHER",
] as const;

const INTERNAL_ACTION_TYPES = [
  "ESCALATION",
  "STATUS_UPDATE",
  "INTERNAL_NOTE",
  "REASSIGNMENT_REQUEST",
  "FOLLOW_UP_NEEDED",
  "INFO_REQUEST",
  "APPROVAL_NEEDED",
  "OTHER",
] as const;

const CATEGORIES = [
  "PAYMENT",
  "DISPUTE",
  "DOCUMENTATION",
  "INQUIRY",
  "COMPLAINT",
  "CONFIRMATION",
  "INTERNAL",
  "OTHER",
] as const;

const PRIORITIES = ["high", "medium", "low"] as const;
const SENTIMENTS = ["positive", "neutral", "negative", "urgent"] as const;

// Persona bucket mapping
const PERSONA_BUCKET_MAP: Record<string, string> = {
  dpd_1_30: "Sam",
  dpd_31_60: "James",
  dpd_61_90: "Katy",
  dpd_91_120: "Troy",
  dpd_121_150: "Gotti",
  dpd_150_plus: "Rocco",
};

// Helper function to get recommended actions based on task type
function getRecommendedAction(taskType: string, isInternal: boolean): string {
  if (isInternal) {
    const internalActions: Record<string, string> = {
      ESCALATION: "Review escalation request and take appropriate action",
      STATUS_UPDATE: "Acknowledge status update and update relevant records",
      INTERNAL_NOTE: "Review note and add to customer file if relevant",
      REASSIGNMENT_REQUEST: "Evaluate and reassign task to appropriate team member",
      FOLLOW_UP_NEEDED: "Schedule follow-up action within 24 hours",
      INFO_REQUEST: "Gather requested information and respond to team member",
      APPROVAL_NEEDED: "Review request and provide approval decision",
      OTHER: "Review internal communication and take appropriate action",
    };
    return internalActions[taskType] || "Review and respond to internal communication";
  }

  const externalActions: Record<string, string> = {
    W9_REQUEST: "Send W9 form to customer via secure channel",
    PAYMENT_PLAN_REQUEST: "Contact customer to discuss and set up payment arrangement",
    DISPUTE_CHARGES: "Review disputed charges and prepare documentation for resolution",
    DISPUTE_PO: "Verify purchase order details with customer and internal records",
    NEEDS_CALLBACK: "Call customer within 24 hours at requested time/number",
    PROMISE_TO_PAY: "Note promised payment date and set reminder for follow-up",
    WRONG_CUSTOMER: "Verify account assignment and correct if necessary",
    INVOICE_COPY_REQUEST: "Resend invoice copy to customer via email",
    PAYMENT_CONFIRMATION: "Verify payment receipt and update account status",
    GENERAL_INQUIRY: "Review inquiry and provide appropriate response",
    OTHER: "Review customer communication and determine next steps",
  };
  return externalActions[taskType] || "Review and respond to customer inquiry";
}

async function triggerWorkflowEngagement(
  supabase: any,
  apiKey: string,
  invoiceId: string,
  userId: string,
  debtorId: string | null,
  emailContext: {
    inboundEmailId: string;
    fromEmail: string;
    subject: string;
    summary: string;
    actions: any[];
  }
) {
  console.log(`[WORKFLOW] Checking workflow engagement for invoice ${invoiceId}`);

  // Fetch invoice with debtor info
  const { data: invoice, error: invoiceError } = await supabase
    .from("invoices")
    .select(`
      id,
      invoice_number,
      amount,
      due_date,
      aging_bucket,
      status,
      debtors (id, name, company_name, email)
    `)
    .eq("id", invoiceId)
    .single();

  if (invoiceError || !invoice) {
    console.log(`[WORKFLOW] Invoice not found: ${invoiceId}`);
    return;
  }

  if (!invoice.aging_bucket || invoice.aging_bucket === "current" || invoice.aging_bucket === "paid") {
    console.log(`[WORKFLOW] Invoice not in active aging bucket: ${invoice.aging_bucket}`);
    return;
  }

  if (invoice.status !== "Open" && invoice.status !== "InPaymentPlan") {
    console.log(`[WORKFLOW] Invoice status not eligible: ${invoice.status}`);
    return;
  }

  // Check for active workflow in this aging bucket
  const { data: workflow, error: workflowError } = await supabase
    .from("collection_workflows")
    .select("id, name, aging_bucket, auto_generate_drafts")
    .eq("aging_bucket", invoice.aging_bucket)
    .eq("is_active", true)
    .or(`user_id.eq.${userId},user_id.is.null`)
    .order("user_id", { ascending: false, nullsFirst: false })
    .limit(1)
    .single();

  if (workflowError || !workflow) {
    console.log(`[WORKFLOW] No active workflow for bucket ${invoice.aging_bucket}`);
    return;
  }

  console.log(`[WORKFLOW] Found active workflow: ${workflow.name} for bucket ${invoice.aging_bucket}`);

  // Get the appropriate persona for this bucket
  const personaName = PERSONA_BUCKET_MAP[invoice.aging_bucket] || "Sam";

  // Fetch persona details
  const { data: persona } = await supabase
    .from("ai_agent_personas")
    .select("id, name, tone_guidelines, persona_summary")
    .eq("name", personaName)
    .single();

  if (!persona) {
    console.log(`[WORKFLOW] Persona ${personaName} not found`);
    return;
  }

  // Check if we already have a pending response draft for this invoice
  const { data: existingDraft } = await supabase
    .from("ai_drafts")
    .select("id")
    .eq("invoice_id", invoiceId)
    .eq("status", "pending_approval")
    .limit(1);

  if (existingDraft && existingDraft.length > 0) {
    console.log(`[WORKFLOW] Pending draft already exists for invoice ${invoiceId}`);
    return;
  }

  // Generate response draft using AI
  const debtor = invoice.debtors as any;
  const systemPrompt = `You are ${persona.name}, an AI collections agent for Recouply.ai. ${persona.persona_summary}

Tone guidelines: ${persona.tone_guidelines}

Generate a professional follow-up email response based on the customer's inbound communication. The response should:
1. Acknowledge their message/concern
2. Address any specific issues or requests they mentioned
3. Move the conversation toward resolution/payment
4. Maintain the appropriate tone for the aging bucket

Keep the response concise and professional.`;

  const userPrompt = `Generate a follow-up response email for:

Customer: ${debtor?.name || "Customer"} (${debtor?.company_name || ""})
Invoice: ${invoice.invoice_number} - $${invoice.amount}
Due Date: ${invoice.due_date}
Aging Bucket: ${invoice.aging_bucket}

Customer's Original Email Subject: ${emailContext.subject}
AI Summary of Customer's Email: ${emailContext.summary}
${emailContext.actions.length > 0 ? `Detected Action Items: ${emailContext.actions.map((a: any) => a.type).join(", ")}` : ""}

Generate a subject line and email body that appropriately responds to this communication.

Return JSON only:
{
  "subject": "Re: Subject line here",
  "body": "Email body here"
}`;

  const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!aiResponse.ok) {
    const errorText = await aiResponse.text();
    throw new Error(`AI API error: ${aiResponse.status} ${errorText}`);
  }

  const aiData = await aiResponse.json();
  const content = aiData.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("No content in AI response for draft");
  }

  // Parse response
  let jsonContent = content.trim();
  if (jsonContent.startsWith("```")) {
    jsonContent = jsonContent.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }

  const draftContent = JSON.parse(jsonContent);

  // Create the draft
  const { error: draftError } = await supabase.from("ai_drafts").insert({
    user_id: userId,
    invoice_id: invoiceId,
    agent_persona_id: persona.id,
    step_number: 0, // Response draft, not part of regular workflow steps
    channel: "email",
    subject: draftContent.subject || `Re: ${emailContext.subject}`,
    message_body: draftContent.body || "Thank you for your response. We will review and get back to you shortly.",
    status: "pending_approval",
    recommended_send_date: new Date().toISOString().split("T")[0],
    days_past_due: Math.floor((Date.now() - new Date(invoice.due_date).getTime()) / (1000 * 60 * 60 * 24)),
  });

  if (draftError) {
    throw new Error(`Failed to create draft: ${draftError.message}`);
  }

  console.log(`[WORKFLOW] ✅ Created response draft for invoice ${invoiceId} using ${personaName}`);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    serviceKey,
    { auth: { persistSession: false } }
  );

  const auth = await authenticateCronOrUser(req, supabase);
  if (!auth.authorized) {
    console.warn("[AI-PROCESS] Rejected unauthorized request:", auth.errorDetail);
    return unauthorizedResponse(corsHeaders);
  }
  const scopedAccountIds = !auth.isCron
    ? Array.from(new Set([auth.userId, auth.effectiveAccountId].filter(Boolean) as string[]))
    : null;

  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    return new Response(JSON.stringify({ error: "LOVABLE_API_KEY not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    let requestBody: { email_id?: string } | null = null;
    const requestText = await req.text();

    if (requestText) {
      try {
        requestBody = JSON.parse(requestText);
      } catch (parseError) {
        console.warn("[AI-PROCESS] Could not parse request body, continuing with batch mode");
      }
    }

    const requestedEmailId = typeof requestBody?.email_id === "string" ? requestBody.email_id : null;

    console.log("[AI-PROCESS] Starting batch processing");

    // Fetch unprocessed emails with full invoice details for status checking
    let emailIds: string[] = [];

    if (requestedEmailId) {
      console.log(`[AI-PROCESS] Targeted processing requested for email ${requestedEmailId}`);

      let targetedQuery = supabase
        .from("inbound_emails")
        .update({ status: "processing", updated_at: new Date().toISOString() })
        .eq("id", requestedEmailId)
        .is("ai_summary", null)
        .in("status", ["received", "linked", "error"]);

      if (scopedAccountIds) {
        targetedQuery = targetedQuery.in("user_id", scopedAccountIds);
      }

      const { data: claimedEmail, error: targetedClaimError } = await targetedQuery
        .select("id")
        .maybeSingle();

      if (targetedClaimError) {
        throw new Error(`Failed to claim targeted email: ${targetedClaimError.message}`);
      }

      if (claimedEmail?.id) {
        emailIds = [claimedEmail.id];
      } else {
        const { data: existingEmail, error: existingEmailError } = await supabase
          .from("inbound_emails")
          .select("id, status, ai_summary")
          .eq("id", requestedEmailId)
          .maybeSingle();

        if (existingEmailError) {
          throw new Error(`Failed to inspect targeted email: ${existingEmailError.message}`);
        }

        if (!existingEmail) {
          return new Response(JSON.stringify({ success: true, processed: 0, message: "Email not found" }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const message = existingEmail.ai_summary || existingEmail.status === "processed"
          ? "Email already processed"
          : "Email already being processed";

        return new Response(JSON.stringify({ success: true, processed: 0, message }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      if (scopedAccountIds) {
        // User-triggered batch run: strictly scoped to caller's account
        const { data: userEmails, error: userEmailsErr } = await supabase
          .from("inbound_emails")
          .select("id")
          .in("user_id", scopedAccountIds)
          .is("ai_summary", null)
          .in("status", ["received", "linked", "error"])
          .limit(50);

        if (userEmailsErr || !userEmails?.length) {
          return new Response(JSON.stringify({ success: true, processed: 0, message: "No emails to process" }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const candidateIds = userEmails.map((e: any) => e.id);
        const { data: actuallyClaimed } = await supabase
          .from("inbound_emails")
          .update({ status: "processing", updated_at: new Date().toISOString() })
          .in("id", candidateIds)
          .in("status", ["received", "linked", "error"])
          .select("id");

        emailIds = (actuallyClaimed || []).map((r: any) => r.id);
      } else {
        // Step 1: Atomically claim unprocessed emails by setting status to 'processing'
        const { data: claimedIds, error: claimError } = await supabase
          .rpc("claim_inbound_emails_for_processing", { batch_limit: 50 });

        if (claimError) {
          console.error("[AI-PROCESS] Failed to claim emails:", claimError.message);
        }

        emailIds = claimedIds?.map((r: any) => r.id) || [];

        if (emailIds.length === 0) {
          // Fallback: direct select + atomic claim returning only rows actually updated
          const { data: fallbackEmails, error: fbError } = await supabase
            .from("inbound_emails")
            .select("id")
            .is("ai_summary", null)
            .in("status", ["received", "linked"])
            .limit(50);

          if (fbError || !fallbackEmails?.length) {
            return new Response(JSON.stringify({ success: true, processed: 0, message: "No emails to process" }), {
              status: 200,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }

          const fbIds = fallbackEmails.map((e: any) => e.id);
          const { data: actuallyClaimed } = await supabase
            .from("inbound_emails")
            .update({ status: "processing", updated_at: new Date().toISOString() })
            .in("id", fbIds)
            .in("status", ["received", "linked"])
            .select("id");

          emailIds = (actuallyClaimed || []).map((r: any) => r.id);
        }
      }

      if (emailIds.length === 0) {
        return new Response(JSON.stringify({ success: true, processed: 0, message: "No emails to process" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Step 2: Fetch full email data for claimed emails
    const { data: emails, error: fetchError } = await supabase
      .from("inbound_emails")
      .select(`
        id,
        user_id,
        from_email,
        subject,
        text_body,
        html_body,
        debtor_id,
        invoice_id,
        debtors (name, company_name, email),
        invoices (id, invoice_number, amount, amount_outstanding, status, due_date, paid_date, aging_bucket)
      `)
      .in("id", emailIds);

    if (fetchError) {
      throw new Error(`Failed to fetch emails: ${fetchError.message}`);
    }

    if (!emails || emails.length === 0) {
      return new Response(JSON.stringify({ success: true, processed: 0, message: "No emails to process" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[AI-PROCESS] Processing ${emails.length} emails`);
    let processed = 0;
    let errors = 0;

    for (const email of emails) {
      try {
        const debtorInfo = email.debtors as any;
        const invoiceInfo = email.invoices as any;

        // --- Invoice payment status check ---
        const invoiceIsPaid = invoiceInfo?.status === "Paid";
        const invoiceIsPartiallyPaid = invoiceInfo?.status === "PartiallyPaid";
        const invoiceIsSettled = invoiceIsPaid || invoiceInfo?.status === "Settled";

        let paymentContext = "";
        if (invoiceInfo) {
          if (invoiceIsPaid) {
            // Fetch latest payment/transaction for this invoice
            const { data: payments } = await supabase
              .from("transactions")
              .select("amount, payment_date, payment_method, reference_number, source_system")
              .eq("invoice_id", email.invoice_id)
              .order("payment_date", { ascending: false })
              .limit(3);

            const paymentDetails = payments && payments.length > 0
              ? payments.map((p: any) => `$${p.amount} on ${p.payment_date} via ${p.payment_method || p.source_system || "N/A"} (ref: ${p.reference_number || "N/A"})`).join("; ")
              : "Payment recorded";

            paymentContext = `\n\n⚠️ IMPORTANT: This invoice is FULLY PAID. Status: ${invoiceInfo.status}. Paid date: ${invoiceInfo.paid_date || "recorded"}. Payment details: ${paymentDetails}. Original amount: $${invoiceInfo.amount}. Amount outstanding: $${invoiceInfo.amount_outstanding || 0}.\nThe AI response MUST acknowledge that this invoice has been paid in full and provide payment confirmation details. Do NOT request further payment. The goal is to close this matter professionally.`;
          } else if (invoiceIsPartiallyPaid) {
            paymentContext = `\n\nNote: This invoice is PARTIALLY PAID. Status: ${invoiceInfo.status}. Original amount: $${invoiceInfo.amount}. Amount outstanding: $${invoiceInfo.amount_outstanding}. The response should acknowledge partial payment received and address the remaining balance.`;
          } else if (invoiceIsSettled) {
            paymentContext = `\n\n⚠️ IMPORTANT: This invoice is SETTLED. Status: ${invoiceInfo.status}. No further payment is required. The response should confirm the settlement and close this matter.`;
          }
        }

        // Check if sender is a team member (internal communication)
        const fromEmailLower = email.from_email?.toLowerCase().trim() || "";
        let isInternalCommunication = false;
        let teamMemberName = "";

        if (email.user_id && fromEmailLower) {
          const { data: teamMember } = await supabase
            .from("team_members")
            .select("name, email")
            .eq("user_id", email.user_id)
            .eq("is_active", true)
            .ilike("email", fromEmailLower)
            .maybeSingle();

          if (teamMember) {
            isInternalCommunication = true;
            teamMemberName = teamMember.name;
            console.log(`[AI-PROCESS] Detected internal communication from team member: ${teamMemberName}`);
          }
        }

        let systemPrompt: string;
        let userPrompt: string;

        if (isInternalCommunication) {
          // Internal communication prompt
          systemPrompt = `You are an AI assistant for Recouply.ai, a collections platform. This email is from an INTERNAL team member (${teamMemberName}), NOT a customer/debtor.

Analyze internal team communications about collection tasks/invoices and extract:
1. A brief 1-3 sentence summary of what the team member is communicating
2. Category classification (always use INTERNAL for team communications)
3. Priority level based on urgency
4. Sentiment analysis
5. Actionable items for the collections team

Valid internal action types: ${INTERNAL_ACTION_TYPES.join(", ")}
Valid categories: INTERNAL
Valid priorities: ${PRIORITIES.join(", ")}
Valid sentiments: ${SENTIMENTS.join(", ")}

Return JSON only in this exact format:
{
  "summary": "Brief summary here",
  "category": "INTERNAL",
  "priority": "medium",
  "sentiment": "neutral",
  "is_internal": true,
  "team_member_name": "${teamMemberName}",
  "actions": [
    {
      "type": "STATUS_UPDATE",
      "confidence": 0.95,
      "details": "Team member provided update on customer contact"
    }
  ]
}`;

          userPrompt = `Analyze this INTERNAL team member email:

From: ${teamMemberName} (${email.from_email})
Subject: ${email.subject}
${debtorInfo ? `Related Debtor: ${debtorInfo.name} (${debtorInfo.company_name})` : ""}
${invoiceInfo ? `Related Invoice: ${invoiceInfo.invoice_number} - $${invoiceInfo.amount}` : ""}

Body:
${email.text_body || email.html_body || "(No body)"}

Extract summary and internal action items. Remember this is internal team communication, not a customer response.`;
        } else {
          // External/customer communication prompt - enhanced with invoice status
          systemPrompt = `You are an AI assistant for Recouply.ai, a collections platform. Analyze customer responses to collection emails and extract:
1. A brief 1-3 sentence summary
2. Category classification
3. Priority level
4. Sentiment analysis
5. Actionable items with type, confidence, and details

Valid action types: ${ACTION_TYPES.join(", ")}
Valid categories: ${CATEGORIES.join(", ")}
Valid priorities: ${PRIORITIES.join(", ")}
Valid sentiments: ${SENTIMENTS.join(", ")}
${invoiceIsSettled ? '\nCRITICAL: The linked invoice is already PAID/SETTLED. If the customer is asking about payment or this invoice, the primary action should be PAYMENT_CONFIRMATION. Do NOT create payment-related tasks. The summary MUST note that the invoice is already paid.' : ''}

Return JSON only in this exact format:
{
  "summary": "Brief summary here",
  "category": "PAYMENT",
  "priority": "high",
  "sentiment": "neutral",
  "actions": [
    {
      "type": "W9_REQUEST",
      "confidence": 0.95,
      "details": "Customer needs W9 before processing payment"
    }
  ]
}`;

          userPrompt = `Analyze this email:

From: ${email.from_email}
Subject: ${email.subject}
${debtorInfo ? `Debtor: ${debtorInfo.name} (${debtorInfo.company_name})` : ""}
${invoiceInfo ? `Invoice: ${invoiceInfo.invoice_number} - $${invoiceInfo.amount} (Status: ${invoiceInfo.status}, Outstanding: $${invoiceInfo.amount_outstanding || 0})` : ""}
${paymentContext}

Body:
${email.text_body || email.html_body || "(No body)"}

Extract summary and actions.`;
        }

        // Call Lovable AI
        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
            temperature: 0.3,
          }),
        });

        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          throw new Error(`AI API error: ${aiResponse.status} ${errorText}`);
        }

        const aiData = await aiResponse.json();
        const content = aiData.choices?.[0]?.message?.content;

        if (!content) {
          throw new Error("No content in AI response");
        }

        // Strip markdown code blocks if present
        let jsonContent = content.trim();
        if (jsonContent.startsWith("```")) {
          jsonContent = jsonContent.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
        }

        // Parse AI response
        const parsed = JSON.parse(jsonContent);
        const summary = parsed.summary || "No summary generated";
        const category = isInternalCommunication ? "INTERNAL" : (parsed.category || "OTHER");
        const priority = parsed.priority || "medium";
        const sentiment = parsed.sentiment || "neutral";
        const actions = parsed.actions || [];

        // Persist AI categorization first while keeping status='processing' until task creation succeeds
        await supabase
          .from("inbound_emails")
          .update({
            ai_summary: isInternalCommunication 
              ? `[INTERNAL - ${teamMemberName}] ${summary}` 
              : summary,
            ai_category: category,
            ai_priority: priority,
            ai_sentiment: sentiment,
            ai_actions: actions,
            ai_processed_at: new Date().toISOString(),
            action_status: actions.length > 0 ? "open" : "closed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", email.id);

        let taskCreationFailed = false;
        let taskCreationErrorMsg: string | null = null;

        // Create tasks from actions with full context for follow-up
        if (actions.length > 0 && email.user_id && email.debtor_id) {
          const { count: existingTaskCount, error: existingTaskCountError } = await supabase
            .from("collection_tasks")
            .select("id", { count: "exact", head: true })
            .eq("inbound_email_id", email.id);

          if (existingTaskCountError) {
            console.error(`[AI-PROCESS] Failed checking existing tasks for email ${email.id}:`, existingTaskCountError.message);
          }

          if ((existingTaskCount ?? 0) > 0) {
            console.log(`[AI-PROCESS] Skipping task creation for email ${email.id}; ${existingTaskCount} task(s) already exist`);
          } else {
          // --- PAID INVOICE: Auto-draft closure response instead of normal tasks ---
          if (invoiceIsSettled && !isInternalCommunication && email.invoice_id) {
            console.log(`[AI-PROCESS] Invoice ${invoiceInfo?.invoice_number} is ${invoiceInfo?.status} — creating closure task + auto-draft`);

            // Fetch payment details for the closure draft
            const { data: payments } = await supabase
              .from("transactions")
              .select("amount, payment_date, payment_method, reference_number, source_system")
              .eq("invoice_id", email.invoice_id)
              .order("payment_date", { ascending: false })
              .limit(5);

            const paymentLines = (payments || []).map((p: any) =>
              `• $${p.amount} received on ${p.payment_date || "N/A"} via ${p.payment_method || p.source_system || "N/A"}${p.reference_number ? ` (Ref: ${p.reference_number})` : ""}`
            ).join("\n");

            // Create a closure task
            const { data: closureTask, error: closureTaskError } = await supabase
              .from("collection_tasks")
              .insert({
                user_id: email.user_id,
                debtor_id: email.debtor_id,
                invoice_id: email.invoice_id,
                task_type: "PAYMENT_CONFIRMATION",
                priority: "normal",
                status: "open",
                summary: `Invoice ${invoiceInfo?.invoice_number || ""} is paid — close matter with customer`,
                details: `Customer emailed regarding invoice ${invoiceInfo?.invoice_number} which is already ${invoiceInfo?.status}. Payment recorded: ${paymentLines || "See transactions"}. An auto-drafted confirmation email has been created to close this matter.`,
                source: "ai_extraction",
                from_email: email.from_email,
                subject: email.subject,
                raw_email: (email.text_body || email.html_body || "").substring(0, 5000),
                ai_reasoning: `Invoice status is "${invoiceInfo?.status}" with $${invoiceInfo?.amount_outstanding || 0} outstanding. AI auto-generated closure response.`,
                recommended_action: "Review and send the auto-drafted payment confirmation email to close this matter.",
                due_date: new Date(Date.now() + 86400000).toISOString().split("T")[0], // 1 day
                inbound_email_id: email.id,
              })
              .select("id")
              .single();

            if (closureTaskError) {
              console.error(`[AI-PROCESS] Error creating closure task:`, closureTaskError.message);
              taskCreationFailed = true;
              taskCreationErrorMsg = closureTaskError.message;
            } else {
              console.log(`[AI-PROCESS] ✅ Created closure task ${closureTask?.id} for paid invoice`);

              // Notify about closure task
              if (closureTask) {
                try {
                  await supabase.functions.invoke("notify-task-created", {
                    body: { taskId: closureTask.id, creatorUserId: email.user_id },
                    headers: { Authorization: `Bearer ${serviceKey}` },
                  });
                } catch (e) {
                  console.warn(`[AI-PROCESS] Notification failed for closure task:`, e);
                }
              }
            }

            // Generate auto-draft closure email
            const personaName = invoiceInfo?.aging_bucket ? (PERSONA_BUCKET_MAP[invoiceInfo.aging_bucket] || "Sam") : "Sam";
            const { data: persona } = await supabase
              .from("ai_agent_personas")
              .select("id, name, tone_guidelines, persona_summary")
              .eq("name", personaName)
              .single();

            const closureDraftPrompt = `Generate a professional payment confirmation email for a PAID invoice.

Customer: ${debtorInfo?.name || "Customer"} (${debtorInfo?.company_name || ""})
Invoice: ${invoiceInfo?.invoice_number} - $${invoiceInfo?.amount}
Status: ${invoiceInfo?.status} (Fully Paid)
Payment Details:
${paymentLines || "Payment has been recorded in our system."}

Customer's Recent Email Subject: ${email.subject}
AI Summary: ${summary}

Write a brief, professional email that:
1. Thanks the customer for their payment
2. Confirms the invoice is paid in full with specific payment details
3. Closes the matter professionally
4. Invites them to reach out if they have any questions

Return JSON only:
{
  "subject": "Re: Subject line here",
  "body": "Email body here"
}`;

            try {
              const draftResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${LOVABLE_API_KEY}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  model: "google/gemini-2.5-flash",
                  messages: [
                    { role: "system", content: `You are ${persona?.name || "Sam"}, a professional collections agent. ${persona?.persona_summary || "You are friendly and professional."}` },
                    { role: "user", content: closureDraftPrompt },
                  ],
                  temperature: 0.5,
                }),
              });

              if (draftResponse.ok) {
                const draftData = await draftResponse.json();
                let draftContent = draftData.choices?.[0]?.message?.content || "";
                if (draftContent.startsWith("```")) {
                  draftContent = draftContent.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
                }
                const parsedDraft = JSON.parse(draftContent);

                await supabase.from("ai_drafts").insert({
                  user_id: email.user_id,
                  invoice_id: email.invoice_id,
                  agent_persona_id: persona?.id || null,
                  step_number: 0,
                  channel: "email",
                  subject: parsedDraft.subject || `Re: ${email.subject}`,
                  message_body: parsedDraft.body || "Thank you for your payment. This invoice has been paid in full.",
                  status: "pending_approval",
                  recommended_send_date: new Date().toISOString().split("T")[0],
                  days_past_due: 0,
                });

                console.log(`[AI-PROCESS] ✅ Created auto-draft closure email for paid invoice ${invoiceInfo?.invoice_number}`);
              }
            } catch (draftErr: any) {
              console.error(`[AI-PROCESS] Failed to generate closure draft:`, draftErr.message);
            }

            // Also auto-close any remaining open tasks for this paid invoice
            const { data: openTasks, error: openTasksErr } = await supabase
              .from("collection_tasks")
              .select("id, task_type")
              .eq("invoice_id", email.invoice_id)
              .in("status", ["open", "in_progress"])
              .neq("id", closureTask?.id || "");

            if (!openTasksErr && openTasks && openTasks.length > 0) {
              const taskIds = openTasks.map((t: any) => t.id);
              await supabase
                .from("collection_tasks")
                .update({
                  status: "done",
                  completed_at: new Date().toISOString(),
                  ai_reasoning: `Auto-closed: Invoice ${invoiceInfo?.invoice_number} is ${invoiceInfo?.status}. No further action required.`,
                })
                .in("id", taskIds);

              console.log(`[AI-PROCESS] ✅ Auto-closed ${openTasks.length} open tasks for paid invoice ${invoiceInfo?.invoice_number}`);
            }

          } else {
            // --- Normal task creation for unpaid invoices ---
            // Calculate due date based on priority (high: 1 day, medium: 3 days, low: 7 days)
            const getDueDate = (actionPriority: string) => {
              const daysMap: Record<string, number> = { high: 1, medium: 3, low: 7 };
              const days = daysMap[actionPriority] || 3;
              const dueDate = new Date();
              dueDate.setDate(dueDate.getDate() + days);
              return dueDate.toISOString().split("T")[0];
            };

            const tasks = actions.map((action: any) => {
              const taskPriority = action.type === "PROMISE_TO_PAY" || action.type === "ESCALATION" ? "high" : 
                                  action.confidence >= 0.9 ? "high" : "normal";
              
              return {
                user_id: email.user_id,
                debtor_id: email.debtor_id,
                invoice_id: email.invoice_id,
                task_type: action.type,
                priority: taskPriority,
                status: "open",
                summary: isInternalCommunication 
                  ? `[Internal] ${action.type}: ${email.subject}`
                  : `${action.type}: ${email.subject}`,
                details: isInternalCommunication
                  ? `From team member ${teamMemberName}: ${action.details || ""}`
                  : (action.details || ""),
                source: isInternalCommunication ? "internal_communication" : "ai_extraction",
                from_email: email.from_email,
                subject: email.subject,
                raw_email: (email.text_body || email.html_body || "").substring(0, 5000),
                ai_reasoning: `AI extracted action with ${Math.round((action.confidence || 0.8) * 100)}% confidence. Category: ${category}, Sentiment: ${sentiment}`,
                recommended_action: getRecommendedAction(action.type, isInternalCommunication),
                due_date: getDueDate(taskPriority),
                inbound_email_id: email.id,
              };
            });

            const { data: createdTasks, error: taskError } = await supabase
              .from("collection_tasks")
              .insert(tasks)
              .select("id");
              
            if (taskError) {
              console.error(`[AI-PROCESS] Error creating tasks:`, taskError.message);
              taskCreationFailed = true;
              taskCreationErrorMsg = taskError.message;
            } else {
              console.log(`[AI-PROCESS] Created ${tasks.length} tasks for email ${email.id}`);
              
              // Send ONE consolidated notification for all tasks from this inbound email
              if (createdTasks && createdTasks.length > 0) {
                try {
                  const taskIds = createdTasks.map((t: any) => t.id);
                  const { data: notifyData, error: notifyError } = await supabase.functions.invoke(
                    "notify-inbound-tasks",
                    {
                      body: {
                        taskIds,
                        inboundEmailId: email.id,
                        creatorUserId: email.user_id,
                      },
                      headers: { Authorization: `Bearer ${serviceKey}` },
                    }
                  );

                  if (notifyError) {
                    console.error(
                      `[AI-PROCESS] Failed to send consolidated notification:`,
                      notifyError.message || notifyError
                    );
                  } else {
                    console.log(`[AI-PROCESS] Consolidated notification sent for ${taskIds.length} tasks`, notifyData);
                  }
                } catch (notifyError: any) {
                  console.error(
                    `[AI-PROCESS] Error invoking consolidated notification:`,
                    notifyError?.message || notifyError
                  );
                }
              }
            }
          }
          }
        }

        // Finalize email status AFTER task creation completes
        if (taskCreationFailed) {
          await supabase
            .from("inbound_emails")
            .update({
              status: "error",
              ai_summary: null,
              error_message: `Task creation failed: ${taskCreationErrorMsg || "unknown error"}`,
              updated_at: new Date().toISOString(),
            })
            .eq("id", email.id);
          continue;
        }

        await supabase
          .from("inbound_emails")
          .update({
            status: "processed",
            error_message: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", email.id);

        // Trigger automatic workflow engagement for external emails linked to invoices (skip for paid/settled)
        if (!isInternalCommunication && email.invoice_id && email.user_id && !invoiceIsSettled) {
          try {
            await triggerWorkflowEngagement(
              supabase,
              LOVABLE_API_KEY,
              email.invoice_id,
              email.user_id,
              email.debtor_id,
              {
                inboundEmailId: email.id,
                fromEmail: email.from_email,
                subject: email.subject,
                summary,
                actions,
              }
            );
          } catch (wfError: any) {
            console.error(`[AI-PROCESS] Workflow engagement failed for email ${email.id}:`, wfError.message);
          }
        } else if (invoiceIsSettled && !isInternalCommunication) {
          console.log(`[AI-PROCESS] Skipping workflow engagement for settled invoice ${invoiceInfo?.invoice_number}`);
        }

        processed++;
        console.log(`[AI-PROCESS] ✅ Processed email ${email.id} (internal: ${isInternalCommunication})`);
      } catch (error: any) {
        console.error(`[AI-PROCESS] ❌ Error processing ${email.id}:`, error.message);
        await supabase
          .from("inbound_emails")
          .update({
            status: "error",
            error_message: `AI processing failed: ${error.message}`,
          })
          .eq("id", email.id);
        errors++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processed,
        errors,
        total: emails.length,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: any) {
    console.error("[AI-PROCESS] Fatal error:", error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
