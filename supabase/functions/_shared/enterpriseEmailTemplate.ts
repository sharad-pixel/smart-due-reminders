/** Shared light, flat layout for platform notices; customer outreach uses its own white-label templates. */
import { INBOUND_EMAIL_DOMAIN } from "./emailConfig.ts";

export const BRAND = {
  primary: '#3b82f6', primaryLight: '#60a5fa', primaryDark: '#1d4ed8',
  accent: '#22c55e', accentDark: '#16a34a', warning: '#f59e0b', destructive: '#ef4444',
  background: '#f8fafc', foreground: '#1e293b', muted: '#64748b',
  cardBg: '#ffffff', border: '#e2e8f0', surfaceLight: '#f1f5f9',
  primarySurface: '#eff6ff', primaryBorder: '#bfdbfe',
} as const;

const LOGO_URL = 'https://recouply.ai/favicon.png';
const FONT_STACK = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`;

export function logoImage(size: number = 36, _whiteCircle: boolean = false): string {
  return `<img src="${LOGO_URL}" alt="Recouply.ai" width="${size}" height="${size}" style="display:block;width:${size}px;height:${size}px;border:0;" />`;
}

// Legacy brain SVGs kept for compatibility
export const BRAIN_SVG_WHITE = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;color:rgba(255,255,255,0.95);"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>`;

export const BRAIN_SVG_BLUE = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;color:#3b82f6;"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>`;

export const BRAIN_SVG_FOOTER = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;color:rgba(255,255,255,0.7);"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>`;

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export interface UserBranding {
  logoUrl?: string | null;
  businessName?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
}

/** Legacy style values remain accepted, but platform notices always use the light layout. */
export function enterpriseHeader(options: {
  style?: 'gradient' | 'light'; title?: string; subtitle?: string; branding?: UserBranding;
} = {}): string {
  const businessName = options.branding?.businessName;
  const context = options.subtitle && options.subtitle !== businessName ? options.subtitle : businessName;
  return `
    <div style="background-color:${BRAND.cardBg};padding:28px 24px 22px;border-top:3px solid ${BRAND.primary};border-bottom:1px solid ${BRAND.border};text-align:left;">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
        <tr><td style="vertical-align:middle;padding-right:10px;">${logoImage(36)}</td>
        <td style="vertical-align:middle;font-family:${FONT_STACK};">
          <span style="color:${BRAND.foreground};font-size:22px;font-weight:700;letter-spacing:0;">Recouply<span style="color:${BRAND.primary};">.ai</span></span>
          <p style="margin:3px 0 0;font-size:11px;line-height:16px;color:${BRAND.muted};">AI Revenue Intelligence</p>
        </td></tr>
      </table>
      ${options.title ? `<h1 style="margin:22px 0 0;font-family:${FONT_STACK};color:${BRAND.foreground};font-size:21px;line-height:29px;font-weight:700;letter-spacing:0;overflow-wrap:anywhere;">${escapeHtml(options.title)}</h1>` : ''}
      ${context ? `<p style="margin:6px 0 0;font-family:${FONT_STACK};font-size:13px;line-height:20px;color:${BRAND.muted};overflow-wrap:anywhere;">${escapeHtml(context)}</p>` : ''}
    </div>`;
}

export function enterpriseFooter(branding?: UserBranding): string {
  return `
    <div style="background-color:${BRAND.background};border-top:1px solid ${BRAND.border};padding:22px 24px;text-align:left;font-family:${FONT_STACK};">
      ${branding?.businessName ? `<p style="margin:0 0 10px;color:${BRAND.muted};font-size:12px;line-height:18px;overflow-wrap:anywhere;">Workspace: ${escapeHtml(branding.businessName)}</p>` : ''}
      <p style="margin:0;color:${BRAND.foreground};font-size:13px;font-weight:600;line-height:20px;">The Order to Cash Operating Model</p>
      <p style="margin:4px 0 12px;color:${BRAND.muted};font-size:12px;line-height:18px;">AI Revenue Intelligence · Recouply.ai</p>
      <p style="margin:0 0 14px;font-size:12px;line-height:22px;">
        <a href="https://recouply.ai/dashboard" style="color:${BRAND.primaryDark};text-decoration:underline;">Dashboard</a>
        &nbsp; · &nbsp; <a href="https://recouply.ai/tasks" style="color:${BRAND.primaryDark};text-decoration:underline;">Tasks</a>
        &nbsp; · &nbsp; <a href="mailto:support@${INBOUND_EMAIL_DOMAIN}" style="color:${BRAND.primaryDark};text-decoration:underline;">Support</a>
      </p>
      <p style="margin:0;color:${BRAND.muted};font-size:11px;line-height:18px;">© ${new Date().getFullYear()} RecouplyAI Inc. · Delaware, USA</p>
    </div>`;
}

export function wrapEnterpriseEmail(body: string, options: {
  headerStyle?: 'gradient' | 'light'; title?: string; subtitle?: string; branding?: UserBranding;
} = {}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!--[if mso]><style>body,table,td {font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
</head>
<body style="font-family:${FONT_STACK};margin:0;padding:16px 12px;background-color:${BRAND.background};color:${BRAND.foreground};line-height:1.6;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"><tr><td align="center">
    <!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
    <div style="width:100%;max-width:600px;margin:0 auto;background-color:${BRAND.cardBg};border:1px solid ${BRAND.border};border-radius:8px;overflow:hidden;text-align:left;box-sizing:border-box;">
      ${enterpriseHeader({ title: options.title, subtitle: options.subtitle, branding: options.branding })}
      <div style="padding:24px;overflow-wrap:anywhere;word-break:break-word;">${body}</div>
      ${enterpriseFooter(options.branding)}
    </div>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr></table>
</body>
</html>`.trim();
}
