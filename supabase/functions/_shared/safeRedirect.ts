// Pure redirect allowlist (no runtime imports) so it can be unit-tested.
const DEFAULT_ORIGINS = ["https://recouply.ai", "https://www.recouply.ai", "https://smart-due-reminders.lovable.app"];

/** Returns redirect only when it points at an approved Recouply origin; otherwise the fallback. */
export function safeRedirect(redirect: unknown, fallback: string, extraOrigins: string[] = []): string {
  if (typeof redirect !== "string" || !redirect) return fallback;
  try {
    const u = new URL(redirect);
    const allowed = [...DEFAULT_ORIGINS, ...extraOrigins];
    const preview = /^https:\/\/[a-z0-9-]+--7ea14a45-a8bf-457b-862d-0e7ecfec3334\.lovable\.app$/.test(u.origin) ||
      u.origin === "https://id-preview--7ea14a45-a8bf-457b-862d-0e7ecfec3334.lovable.app";
    if (u.protocol !== "https:" || (!allowed.includes(u.origin) && !preview)) return fallback;
    return `${u.origin}${u.pathname}`;
  } catch {
    return fallback;
  }
}


/** Returns the request origin when it is an approved Recouply origin, otherwise the production origin. */
export function safeOrigin(origin: unknown, fallback = "https://recouply.ai"): string {
  if (typeof origin !== "string" || !origin) return fallback;
  return new URL(safeRedirect(`${origin.replace(/\/+$/, "")}/`, `${fallback}/`)).origin;
}
