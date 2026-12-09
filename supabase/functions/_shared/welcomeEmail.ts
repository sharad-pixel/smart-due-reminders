import { BRAND, wrapEnterpriseEmail } from "./enterpriseEmailTemplate.ts";

export const WELCOME_SUPPORT_CC = "support@recouply.ai";
export const WELCOME_EMAIL_SUBJECT = "Welcome to Recouply.ai — AI Revenue Intelligence";

export const escapeEmailHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function getWelcomeEmailRecipients(email: string) {
  const to = email.trim();
  return {
    to: [to],
    cc: to.toLowerCase() === WELCOME_SUPPORT_CC ? [] : [WELCOME_SUPPORT_CC],
  };
}

export function buildWelcomeEmailContent({ userName, companyName }: { userName?: string; companyName?: string }) {
  const displayName = userName?.trim() || companyName?.trim() || "there";
  const safeName = escapeEmailHtml(displayName);
  const companyContext = companyName?.trim()
    ? ` for <strong>${escapeEmailHtml(companyName.trim())}</strong>`
    : "";

  const bodyContent = `
    <h2 style="margin:0 0 20px;color:${BRAND.foreground};font-size:24px;font-weight:700;line-height:1.3;">
      Welcome to Recouply.ai
    </h2>
    <p style="margin:0 0 18px;color:#475569;font-size:15px;line-height:1.7;">Hi ${safeName},</p>
    <p style="margin:0 0 18px;color:#475569;font-size:15px;line-height:1.7;">
      Your AI Revenue Intelligence workspace${companyContext} is ready. Recouply.ai connects invoices, payments, customer risk, and follow-up so your team can move from contract to cash with clearer ownership and control.
    </p>

    <div style="background-color:#f8fafc;border:1px solid ${BRAND.border};border-radius:8px;padding:20px;margin:24px 0;">
      <h3 style="margin:0 0 12px;color:${BRAND.foreground};font-size:17px;font-weight:600;">Set up your workspace in three steps</h3>
      <ol style="margin:0;padding:0 0 0 20px;color:#475569;font-size:14px;line-height:1.8;">
        <li style="margin-bottom:10px;"><strong>Connect your invoice data.</strong> Connect Stripe or QuickBooks, or import accounts and invoices through Data Center.</li>
        <li style="margin-bottom:10px;"><strong>Review your receivables.</strong> Check open balances, aging, customer credit limits, and payment risk.</li>
        <li><strong>Choose your follow-up controls.</strong> Configure outreach workflows, approval settings, and exception ownership before customer messages go out.</li>
      </ol>
    </div>

    <div style="text-align:center;margin:28px 0;">
      <a href="https://recouply.ai/hub" style="display:inline-block;background-color:${BRAND.primary};color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:8px;font-size:15px;font-weight:600;">
        Open your workspace
      </a>
    </div>

    <p style="margin:24px 0 18px;color:#475569;font-size:14px;line-height:1.7;">
      Need a hand? Reply to this email or contact <a href="mailto:support@recouply.ai" style="color:${BRAND.primary};text-decoration:none;font-weight:600;">support@recouply.ai</a>. We can help you connect your existing systems without replacing your accounting or payment platform.
    </p>

    <div style="margin:24px 0 0;padding-top:18px;border-top:1px solid ${BRAND.border};">
      <p style="margin:0;color:${BRAND.foreground};font-size:15px;font-weight:600;">Sharad Chanana</p>
      <p style="margin:4px 0 0;color:${BRAND.muted};font-size:13px;">Founder, Recouply.ai</p>
      <p style="margin:8px 0 0;color:${BRAND.primary};font-size:12px;font-weight:600;">The Order to Cash Operating Model</p>
    </div>
  `;

  const html = wrapEnterpriseEmail(bodyContent, {
    headerStyle: "light",
    title: "Welcome to Recouply.ai",
    subtitle: "AI Revenue Intelligence · The Order to Cash Operating Model",
  });

  const text = `Welcome to Recouply.ai\n\nHi ${displayName},\n\nYour AI Revenue Intelligence workspace is ready. Connect Stripe or QuickBooks, or import accounts and invoices through Data Center. Review open balances, aging, credit limits, and payment risk, then configure outreach approvals and exception ownership.\n\nOpen your workspace: https://recouply.ai/hub\n\nNeed help? Reply to this email or contact support@recouply.ai.\n\nSharad Chanana\nFounder, Recouply.ai`;

  return { displayName, html, text };
}
