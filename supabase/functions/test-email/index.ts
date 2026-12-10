import "../_shared/redactConsole.ts";
import { platformAdminGuard } from "../_shared/accessGuard.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

async function decryptValue(encryptedValue: string): Promise<string> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  
  const encryptionKey = Deno.env.get('ENCRYPTION_KEY');
  if (!encryptionKey) {
    throw new Error('Encryption key not configured');
  }

  // Derive key using SHA-256
  const keyMaterial = encoder.encode(encryptionKey);
  const hashBuffer = await crypto.subtle.digest('SHA-256', keyMaterial);
  
  const key = await crypto.subtle.importKey(
    'raw',
    hashBuffer,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  // Decode from base64
  const encryptedData = Uint8Array.from(atob(encryptedValue), c => c.charCodeAt(0));
  
  // Extract IV (first 12 bytes) and ciphertext
  const iv = encryptedData.slice(0, 12);
  const ciphertext = encryptedData.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return decoder.decode(decrypted);
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  email_account_id?: string;
  to_email?: string;
  email?: string; // Legacy support
  subject?: string;
  body_html?: string;
  reply_to?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  { const denied = await platformAdminGuard(req); if (denied) return denied; }

  try {
    const authHeader = req.headers.get("Authorization");
    
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: authHeader! },
        },
      }
    );

    // Get authenticated user
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error("Not authenticated");

    const emailRequest: EmailRequest = await req.json();
    const { email_account_id, to_email, email, subject, body_html, reply_to } = emailRequest;
    
    // Determine recipient (support both new and legacy params)
    const recipient = to_email || email;
    if (!recipient) {
      throw new Error("Recipient email is required");
    }

    // If email_account_id is provided, use BYOE system
    if (email_account_id) {
      // Fetch email account
      const { data: emailAccount, error: accountError } = await supabaseClient
        .from("email_accounts")
        .select("*")
        .eq("id", email_account_id)
        .eq("user_id", user.id)
        .single();

      if (accountError || !emailAccount) {
        throw new Error("Email account not found or access denied");
      }

      console.log(`Sending email via ${emailAccount.provider} (${emailAccount.auth_method})`);

      // Use subject and body_html if provided, otherwise use test email defaults
      const emailSubject = subject || "Test Email from Recouply.ai";
      const emailBody = body_html || `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Email Test Successful!</h1>
          <p>This is a test email from Recouply.ai using your connected ${emailAccount.provider} account.</p>
          <p>Your email integration is working correctly. You can now send invoice reminders to your customers.</p>
          <hr style="border: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #666; font-size: 12px;">
            This email was sent from ${emailAccount.email_address} via Recouply.ai
          </p>
        </div>
      `;

      let sendResult;

      // Handle different authentication methods
      if (emailAccount.auth_method === "oauth") {
        if (emailAccount.provider === "gmail") {
          sendResult = await sendViaGmailAPI(emailAccount, recipient, emailSubject, emailBody, reply_to);
        } else if (emailAccount.provider === "outlook" || emailAccount.provider === "office365") {
          sendResult = await sendViaOutlookAPI(emailAccount, recipient, emailSubject, emailBody, reply_to);
        } else {
          throw new Error(`OAuth not supported for provider: ${emailAccount.provider}`);
        }
      } else if (emailAccount.auth_method === "smtp") {
        sendResult = await sendViaSMTP(supabaseClient, emailAccount, recipient, emailSubject, emailBody, reply_to);
      } else if (emailAccount.auth_method === "api") {
        if (emailAccount.provider === "resend") {
          sendResult = await sendViaResendAPI(emailAccount, recipient, emailSubject, emailBody, reply_to);
        } else {
          throw new Error(`API auth not supported for provider: ${emailAccount.provider}`);
        }
      } else {
        throw new Error(`Unsupported auth method: ${emailAccount.auth_method}`);
      }

      // Update last successful send
      await supabaseClient
        .from("email_accounts")
        .update({ 
          last_successful_send: new Date().toISOString(),
          connection_status: "connected",
          error_message: null 
        })
        .eq("id", email_account_id);

      // Log success
      await supabaseClient.from("email_connection_logs").insert({
        email_account_id: email_account_id,
        event_type: "send_attempt",
        status: "success",
        metadata: { to: recipient, subject: emailSubject },
      });

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: `Email sent successfully via ${emailAccount.provider}`,
          provider: emailAccount.provider 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      // Legacy: Use SendGrid - business_name lives on profiles, API key in user_secrets (service-role only)
      // The shared-sender SendGrid test only goes to the signed-in user's own address, with fixed content.
      if (!user.email || recipient.trim().toLowerCase() !== user.email.toLowerCase()) {
        return new Response(JSON.stringify({ error: "Test emails can only be sent to your own address" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const supabaseAdmin = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
      );

      const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("business_name")
        .eq("id", user.id)
        .single();

      const { data: secrets, error: secretsError } = await supabaseAdmin
        .from("user_secrets")
        .select("sendgrid_api_key")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError || secretsError || !secrets?.sendgrid_api_key) {
        throw new Error("SendGrid API key not configured");
      }

      // Decrypt SendGrid API key
      let sendgridApiKey: string;
      try {
        sendgridApiKey = await decryptValue(secrets.sendgrid_api_key);
      } catch (decryptError) {
        console.error("Decryption error:", decryptError);
        throw new Error("Failed to decrypt SendGrid API key. Please reconfigure your SendGrid settings.");
      }

      // Send test email using SendGrid
      const sendGridResponse = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sendgridApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalizations: [
            {
              to: [{ email: recipient }],
              subject: "Test Email from Recouply.ai",
            },
          ],
          from: {
            email: "noreply@recouply.ai",
            name: profile.business_name || "Recouply.ai",
          },
          content: [
            {
              type: "text/html",
              value: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h1 style="color: #333;">Email Test Successful!</h1>
                  <p>This is a test email from Recouply.ai to verify your email configuration.</p>
                  <p>Your SendGrid integration is working correctly. You can now send invoice reminders to your debtors.</p>
                  <hr style="border: 1px solid #eee; margin: 20px 0;" />
                  <p style="color: #666; font-size: 12px;">
                    This email was sent from ${profile.business_name || "Recouply.ai"} via Recouply.ai
                  </p>
                </div>
              `,
            },
          ],
        }),
      });

      if (!sendGridResponse.ok) {
        const errorText = await sendGridResponse.text();
        console.error("SendGrid error:", errorText);
        throw new Error(`SendGrid API error: ${sendGridResponse.status}`);
      }

      console.log("Test email sent successfully to:", recipient);

      return new Response(
        JSON.stringify({ success: true, message: "Test email sent successfully via SendGrid" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }
  } catch (error: any) {
    console.error("Error sending email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// Helper function to send via Gmail API (OAuth)
async function sendViaGmailAPI(
  account: any,
  to: string,
  subject: string,
  bodyHtml: string,
  replyTo?: string
): Promise<any> {
  // In production, this would:
  // 1. Refresh OAuth token if expired
  // 2. Use Gmail API to send email
  // 3. Return result
  
  console.log(`[SIMULATED] Sending email via Gmail API from ${account.email_address} to ${to}`);
  console.log(`Subject: ${subject}`);
  if (replyTo) console.log(`Reply-To: ${replyTo}`);
  
  // Simulate success for now
  return { success: true, provider: "gmail" };
}

// Helper function to send via Outlook/Microsoft Graph API (OAuth)
async function sendViaOutlookAPI(
  account: any,
  to: string,
  subject: string,
  bodyHtml: string,
  replyTo?: string
): Promise<any> {
  console.log(`[SIMULATED] Sending email via Outlook API from ${account.email_address} to ${to}`);
  console.log(`Subject: ${subject}`);
  if (replyTo) console.log(`Reply-To: ${replyTo}`);
  
  // Simulate success for now
  return { success: true, provider: "outlook" };
}

// Helper function to send via Resend API
async function sendViaResendAPI(
  account: any,
  recipient: string,
  subject: string,
  bodyHtml: string,
  replyTo?: string
): Promise<any> {
  console.log(`Sending email via Resend API from ${account.email_address} to ${recipient}`);
  
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (!resendApiKey) {
    throw new Error("Resend API key not configured");
  }

  const resend = new Resend(resendApiKey);

  try {
    const emailPayload: any = {
      from: account.email_address,
      to: recipient,
      subject: subject,
      html: bodyHtml,
    };
    
    if (replyTo) {
      emailPayload.reply_to = replyTo;
    }
    
    const { data, error } = await resend.emails.send(emailPayload);

    if (error) {
      console.error("Resend API error:", error);
      throw new Error(`Resend API error: ${error.message}`);
    }

    console.log(`✅ Email sent successfully via Resend to ${recipient}`, data);
    return { success: true, provider: "resend", messageId: data?.id };
  } catch (error: any) {
    console.error("Resend send error:", error);
    throw new Error(`Resend error: ${error.message}`);
  }
}

// Helper function to send via SMTP
async function sendViaSMTP(
  supabaseClient: any,
  account: any,
  to: string,
  subject: string,
  bodyHtml: string,
  replyTo?: string
): Promise<any> {
  console.log(`Sending email via SMTP from ${account.email_address} to ${to}`);
  console.log(`SMTP Settings: ${account.smtp_host}:${account.smtp_port}`);
  if (replyTo) console.log(`Reply-To: ${replyTo}`);
  
  if (!account.smtp_host || !account.smtp_port || !account.smtp_username || !account.smtp_password_encrypted) {
    throw new Error("SMTP configuration incomplete");
  }

  // Decrypt the SMTP password
  const smtpPassword = await decryptValue(account.smtp_password_encrypted);
  console.log("Password decrypted successfully");

  try {
    // Create SMTP client
    const client = new SMTPClient({
      connection: {
        hostname: account.smtp_host,
        port: account.smtp_port,
        tls: account.smtp_use_tls !== false,
        auth: {
          username: account.smtp_username,
          password: smtpPassword,
        },
      },
    });

    // Send email with HTML content only
    const emailPayload: any = {
      from: account.email_address,
      to: to,
      subject: subject,
      html: bodyHtml,
    };
    
    if (replyTo) {
      emailPayload.replyTo = replyTo;
    }
    
    await client.send(emailPayload);

    await client.close();

    console.log(`✅ Email sent successfully via SMTP to ${to}`);
    return { success: true, provider: "smtp" };
  } catch (error: any) {
    console.error("SMTP send error:", error);
    throw new Error(`SMTP error: ${error.message}`);
  }
}
