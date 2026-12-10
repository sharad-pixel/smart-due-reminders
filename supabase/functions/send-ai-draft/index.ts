import "../_shared/redactConsole.ts";
import { userCanWrite } from "../_shared/accessGuard.ts";
// ⚠️ EMAIL DOMAIN WARNING ⚠️
// This function sends emails via Resend.
// The FROM email MUST use verified domain: send.inbound.services.recouply.ai
// DO NOT change to @recouply.ai - it will fail!
// See: supabase/functions/_shared/emailConfig.ts

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { getSenderIdentity, renderEmail, type BrandingConfig } from "../_shared/renderBrandedEmail.ts";
import { getOutreachContacts } from "../_shared/contactUtils.ts";
import { INBOUND_EMAIL_DOMAIN } from "../_shared/emailConfig.ts";
import { cleanAndReplaceContent, cleanSubjectLine, type InvoiceData, type DebtorData, type BrandingData } from "../_shared/draftContentEngine.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Decrypt a value using AES-GCM (kept for SMS Twilio credentials)
async function decryptValue(encryptedValue: string): Promise<string> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  
  const encryptionKey = Deno.env.get('ENCRYPTION_KEY');
  if (!encryptionKey) {
    throw new Error('Encryption key not configured');
  }

  const keyMaterial = encoder.encode(encryptionKey);
  const key = await crypto.subtle.importKey(
    'raw',
    keyMaterial.slice(0, 32),
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const encryptedData = Uint8Array.from(atob(encryptedValue), c => c.charCodeAt(0));
  const iv = encryptedData.slice(0, 12);
  const ciphertext = encryptedData.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return decoder.decode(decrypted);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { draft_id, outreach_category, debtor_id, subject, message_body, channel, context, recipient_email, cc_emails } = body;
    
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization")! },
        },
      }
    );

    // Service role client for operations that need to bypass RLS (team member updates)
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get authenticated user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    // ── DIRECT SEND MODE (expansion outreach, etc.) ──
    // When no draft_id is provided but debtor_id + subject + message_body are given
    if (!draft_id && debtor_id && subject && message_body) {
      console.log(`[send-ai-draft] Direct send mode for debtor ${debtor_id}, context: ${context || 'direct'}`);

      // Fetch debtor
      const { data: debtor, error: debtorErr } = await supabaseClient
        .from("debtors")
        .select("id, user_id, name, company_name, email, phone, outreach_paused")
        .eq("id", debtor_id)
        .single();
      if (debtorErr || !debtor || !(await userCanWrite(supabaseClient, user.id, debtor.user_id))) throw new Error("Account not found");

      // Check if outreach is paused
      if (debtor.outreach_paused === true) {
        return new Response(
          JSON.stringify({ success: false, error: "Outreach is paused for this account. Please resume outreach before sending." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Resolve recipients
      const outreachContacts = await getOutreachContacts(supabaseClient, debtor_id, debtor);
      let allEmails = [...outreachContacts.emails];

      // Add explicit recipient if provided and not already in list
      if (recipient_email && !allEmails.includes(recipient_email)) {
        allEmails.unshift(recipient_email);
      }
      // Add CC emails
      if (cc_emails && Array.isArray(cc_emails)) {
        for (const cc of cc_emails) {
          if (cc && !allEmails.includes(cc)) allEmails.push(cc);
        }
      }

      if (allEmails.length === 0) {
        throw new Error("No email recipients found. Please add a contact or enter an email address.");
      }

      // Fetch branding
      const { data: effectiveAccountId } = await supabaseClient.rpc('get_effective_account_id', { p_user_id: user.id });
      const brandingOwnerId = effectiveAccountId || user.id;
      const { data: branding } = await supabaseClient
        .from("branding_settings")
        .select("logo_url, business_name, from_name, email_signature, email_footer, primary_color, email_format, stripe_payment_link")
        .eq("user_id", brandingOwnerId)
        .single();

      const brandingConfig: BrandingConfig = {
        business_name: branding?.business_name,
        from_name: branding?.from_name,
        logo_url: branding?.logo_url,
        primary_color: branding?.primary_color,
        email_signature: branding?.email_signature,
        email_footer: branding?.email_footer,
        email_format: (branding?.email_format as 'simple' | 'enhanced') || 'simple',
      };

      const senderIdentity = getSenderIdentity(brandingConfig);
      const fromEmail = senderIdentity.fromEmail;
      const replyToAddress = `debtor+${debtor_id}@${INBOUND_EMAIL_DOMAIN}`;
      const formattedBody = message_body.replace(/\n/g, "<br>");

      const emailHtml = renderEmail({
        brand: brandingConfig,
        subject,
        bodyHtml: formattedBody,
        meta: { debtorId: debtor_id },
      });

      const sendEmailResponse = await fetch(
        `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
          },
          body: JSON.stringify({
            to: allEmails,
            from: fromEmail,
            reply_to: replyToAddress,
            subject,
            html: emailHtml,
          }),
        }
      );

      const emailResult = await sendEmailResponse.json();
      if (!sendEmailResponse.ok) {
        console.error("Direct send email error:", emailResult);
        throw new Error(`Failed to send email: ${emailResult.error || "Unknown error"}`);
      }

      // Log outreach
      await supabaseClient.from("outreach_logs").insert({
        user_id: user.id,
        debtor_id: debtor_id,
        channel: channel || "email",
        subject,
        message_body,
        sent_to: allEmails.join(', '),
        sent_from: fromEmail,
        status: "sent",
        sent_at: new Date().toISOString(),
        delivery_metadata: {
          context: context || "direct",
          reply_to: replyToAddress,
          recipients_count: allEmails.length,
        },
      });

      // Log activity
      await supabaseAdmin.from("collection_activities").insert({
        user_id: user.id,
        debtor_id: debtor_id,
        activity_type: context === "expansion_outreach" ? "expansion_outreach" : "outreach",
        direction: "outbound",
        channel: channel || "email",
        subject,
        message_body,
        sent_at: new Date().toISOString(),
        metadata: {
          from_email: fromEmail,
          context: context || "direct",
          recipients: allEmails,
        },
      });

      return new Response(
        JSON.stringify({ success: true, message: `Email sent to ${allEmails.length} recipient(s)` }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── STANDARD DRAFT MODE ──
    // Fetch the draft with related data
    const { data: draft, error: draftError } = await supabaseClient
      .from("ai_drafts")
      .select("*, invoices(*, debtors(*))")
      .eq("id", draft_id)
      .single();

    if (draftError || !draft || !(await userCanWrite(supabaseClient, user.id, draft.user_id))) throw new Error("Draft not found");

    // CRITICAL: Prevent duplicate sends - check if already sent
    // NOTE: draft_status enum does NOT include 'sent'; use sent_at as the source of truth.
    if (draft.sent_at) {
      console.log(`Draft ${draft_id} already sent at ${draft.sent_at}, skipping`);
      return new Response(
        JSON.stringify({
          success: false,
          error: "Draft already sent",
          sent_at: draft.sent_at,
          already_sent: true,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const invoice = draft.invoices;
    if (!invoice) {
      throw new Error(
        "Draft is not linked to an invoice. Please regenerate the message from the invoice page and try again."
      );
    }

    // Determine draft context (so we can allow payment acknowledgments on Paid invoices)
    const { data: lastCmdLog } = await supabaseClient
      .from("ai_command_logs")
      .select("context_type")
      .eq("draft_id", draft_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const draftContextType = (lastCmdLog?.context_type || "").toLowerCase();

    // CRITICAL: Prevent sending collection outreach to settled invoices
    // EXCEPT for payment acknowledgment/thank you messages which ARE intended for paid invoices
    const settledStatuses = ['Paid', 'Canceled', 'Voided', 'Credited', 'Written Off', 'paid', 'canceled', 'voided', 'credited', 'written off'];
    const isPaymentAcknowledgment =
      draftContextType === "payment_acknowledgment" ||
      (draft.subject?.toLowerCase().includes('thank') && draft.subject?.toLowerCase().includes('payment')) ||
      (draft.message_body?.toLowerCase().includes('thank you') && draft.message_body?.toLowerCase().includes('payment')) ||
      (draft.message_body?.toLowerCase().includes('acknowledge') && draft.message_body?.toLowerCase().includes('payment'));

    if (settledStatuses.includes(invoice.status) && !isPaymentAcknowledgment) {
      console.log(
        `Draft ${draft_id} blocked: invoice ${invoice.id} has status ${invoice.status}; context=${draftContextType || 'unknown'}`
      );
      return new Response(
        JSON.stringify({
          success: false,
          error: `Cannot send collection outreach to ${invoice.status} invoices.`,
          invoice_status: invoice.status,
          draft_context: draftContextType || null,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (isPaymentAcknowledgment) {
      console.log(
        `Payment acknowledgment draft ${draft_id} allowed for ${invoice.status} invoice ${invoice.id}; context=${draftContextType || 'heuristic'}`
      );
    }

    const debtor = invoice.debtors;
    if (!debtor) {
      throw new Error(
        "Invoice is missing its linked account. Please refresh the invoice and try again."
      );
    }

    // Check if outreach is paused at account or invoice level
    if (debtor.outreach_paused === true) {
      return new Response(
        JSON.stringify({ success: false, error: "Outreach is paused for this account. Please resume outreach before sending." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (invoice.outreach_paused === true) {
      return new Response(
        JSON.stringify({ success: false, error: "Outreach is paused for this invoice. Please resume outreach before sending." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Calculate days past due for template replacement
    const invoiceDueDate = new Date(invoice.due_date);
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    const daysPastDue = Math.max(0, Math.floor((todayDate.getTime() - invoiceDueDate.getTime()) / (1000 * 60 * 60 * 24)));

    // Fetch branding first so we can use stripe_payment_link in template vars
    // Get effective account ID (for team member support)
    const { data: effectiveAccountId } = await supabaseClient.rpc('get_effective_account_id', { p_user_id: user.id });
    const brandingOwnerId = effectiveAccountId || user.id;

    // Fetch branding settings for signature and From name (using effective account)
    const { data: branding } = await supabaseClient
      .from("branding_settings")
      .select("logo_url, business_name, from_name, email_signature, email_footer, primary_color, ar_page_public_token, ar_page_enabled, include_portal_link_in_outreach, public_invoice_links_enabled, stripe_payment_link, escalation_contact_name, escalation_contact_email, escalation_contact_phone, email_format")
      .eq("user_id", brandingOwnerId)
      .single();
    
    // Build Payment Portal URL (debtor-portal, always available)
    const _arPageUrl = branding?.ar_page_public_token && branding?.ar_page_enabled 
      ? `https://recouply.ai/ar/${branding.ar_page_public_token}` 
      : '';

    // Fetch persona name for signature
    let personaName = 'Collections Team';
    if (draft.agent_persona_id) {
      const { data: personaData } = await supabaseClient
        .from('ai_agent_personas')
        .select('name')
        .eq('id', draft.agent_persona_id)
        .single();
      personaName = personaData?.name || 'Collections Team';
    }

    // Build invoice data for the unified engine
    const invoiceData: InvoiceData = {
      id: invoice.id,
      invoice_number: invoice.invoice_number || invoice.reference_id || '',
      amount: invoice.amount || 0,
      amount_outstanding: invoice.amount_outstanding,
      currency: invoice.currency || 'USD',
      due_date: invoice.due_date,
      product_description: invoice.product_description,
      external_link: invoice.external_link,
      stripe_hosted_url: invoice.stripe_hosted_url,
      integration_url: invoice.integration_url,
      public_token: invoice.public_token,
    };

    // Build debtor data
    const debtorData: DebtorData = {
      id: debtor?.id,
      name: debtor?.name,
      company_name: debtor?.company_name,
    };

    // Build branding data
    const brandingData: BrandingData = {
      business_name: branding?.business_name,
      from_name: branding?.from_name,
      email_signature: branding?.email_signature,
      email_footer: branding?.email_footer,
      stripe_payment_link: branding?.stripe_payment_link,
      ar_page_public_token: branding?.ar_page_public_token,
      ar_page_enabled: branding?.ar_page_enabled,
      public_invoice_links_enabled: branding?.public_invoice_links_enabled,
      escalation_contact_name: branding?.escalation_contact_name,
      escalation_contact_email: branding?.escalation_contact_email,
      escalation_contact_phone: branding?.escalation_contact_phone,
    };

    // Use unified draft content engine for processing
    const processedBody = cleanAndReplaceContent(
      draft.message_body,
      invoiceData,
      debtorData,
      brandingData,
      debtor?.name,
      personaName
    );

    const processedSubject = cleanSubjectLine(
      draft.subject || 'Payment Reminder',
      invoiceData,
      debtorData,
      brandingData,
      debtor?.name,
      personaName
    );
    // Fetch all outreach-enabled contacts with fallback to debtor record
    const outreachContacts = await getOutreachContacts(supabaseClient, debtor?.id, debtor);
    const allEmails = outreachContacts.emails;
    const allPhones = outreachContacts.phones;
    
    console.log(`Outreach contacts: ${allEmails.length} emails, ${allPhones.length} phones`);

    // Build branding config for the new email renderer
    const brandingConfig: BrandingConfig = {
      business_name: branding?.business_name,
      from_name: branding?.from_name,
      logo_url: branding?.logo_url,
      primary_color: branding?.primary_color,
      email_signature: branding?.email_signature,
      email_footer: branding?.email_footer,
      email_format: (branding?.email_format as 'simple' | 'enhanced') || 'simple',
      ar_page_public_token: branding?.ar_page_public_token,
      ar_page_enabled: branding?.ar_page_enabled,
      stripe_payment_link: branding?.stripe_payment_link,
    };

    // Get sender identity using the new deterministic system
    const senderIdentity = getSenderIdentity(brandingConfig);
    const fromEmail = senderIdentity.fromEmail;

    let sendResult = { success: false, message: "", replyTo: "" };
    let sentFrom = fromEmail;

    // Send based on channel
    if (draft.channel === "email") {
      if (allEmails.length === 0) {
        throw new Error("No email found for this account. Please add a contact with email and enable outreach.");
      }
      
      // Use platform email - reply-to is based on invoice (uses shared config)
      const replyToAddress = `invoice+${invoice.id}@${INBOUND_EMAIL_DOMAIN}`;
      
      console.log(`Sending email via platform from ${fromEmail} to ${allEmails.join(', ')} with reply-to: ${replyToAddress}`);

      // Format message body with line breaks
      const formattedBody = processedBody.replace(/\n/g, "<br>");

      // Build secure invoice URL from public_token (always available for security)
      const secureInvoiceUrl = invoice.public_token 
        ? `https://recouply.ai/invoice/${invoice.public_token}` 
        : undefined;

      // Build email using the new renderEmail function that respects email_format setting
      const emailHtml = renderEmail({
        brand: brandingConfig,
        subject: processedSubject,
        bodyHtml: formattedBody,
        secureInvoiceUrl,
        cta: branding?.stripe_payment_link ? {
          label: `Pay Invoice - $${invoice.amount?.toLocaleString() || '0'}`,
          url: branding.stripe_payment_link,
        } : undefined,
        meta: {
          invoiceId: invoice.id,
          debtorId: debtor?.id,
          agentName: personaName,
        },
      });

      // Send to ALL outreach-enabled contacts
      const sendEmailResponse = await fetch(
        `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
          },
          body: JSON.stringify({
            to: allEmails, // Send to all outreach-enabled contacts
            from: fromEmail,
            reply_to: replyToAddress,
            subject: processedSubject,
            html: emailHtml,
          }),
        }
      );

      const emailResult = await sendEmailResponse.json();

      if (!sendEmailResponse.ok) {
        console.error("Platform email error:", emailResult);
        throw new Error(`Failed to send email: ${emailResult.error || "Unknown error"}`);
      }

      sendResult = { 
        success: true, 
        message: `Email sent successfully to ${allEmails.length} recipient(s)`,
        replyTo: replyToAddress
      };
    }

    // Log the outreach
    await supabaseClient.from("outreach_logs").insert({
      user_id: user.id,
      invoice_id: invoice.id,
      debtor_id: debtor.id,
      channel: draft.channel,
      subject: draft.subject,
      message_body: draft.message_body,
      sent_to: draft.channel === "email" ? allEmails.join(', ') : allPhones.join(', '),
      sent_from: sentFrom,
      status: "sent",
      sent_at: new Date().toISOString(),
      delivery_metadata: {
        draft_id: draft_id,
        reply_to: sendResult.replyTo || undefined,
        platform_send: draft.channel === "email",
        recipients_count: draft.channel === "email" ? allEmails.length : allPhones.length,
        outreach_category: outreach_category || "standard",
      },
    });

    // Log collection activity with proactive category tagging
    await supabaseAdmin.from("collection_activities").insert({
      user_id: user.id,
      debtor_id: debtor.id,
      invoice_id: invoice.id,
      linked_draft_id: draft_id,
      activity_type: outreach_category === "proactive" ? "proactive_outreach" : "outreach",
      direction: "outbound",
      channel: draft.channel || "email",
      subject: processedSubject,
      message_body: processedBody,
      sent_at: new Date().toISOString(),
      metadata: {
        from_email: sentFrom,
        outreach_category: outreach_category || "standard",
        platform_send: true,
        recipients: draft.channel === "email" ? allEmails : allPhones,
      },
    });

    // Update invoice last_contact_date (use admin client for team member access)
    await supabaseAdmin
      .from("invoices")
      .update({ last_contact_date: new Date().toISOString().split('T')[0] })
      .eq("id", invoice.id);

    // Mark draft as sent by setting sent_at timestamp (use admin client for team member access)
    // Keep status as-is (approved/pending_approval) since draft_status enum does not include 'sent'
    await supabaseAdmin
      .from("ai_drafts")
      .update({
        sent_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", draft_id);

    return new Response(
      JSON.stringify(sendResult),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-ai-draft:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
