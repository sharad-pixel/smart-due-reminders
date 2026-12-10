// Masks email addresses in every console call of the importing function so
// personal contact details never reach service diagnostics.
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
export const maskEmails = (s: string) => s.replace(EMAIL, "[redacted-email]");
const scrub = (v: unknown, depth = 0): unknown => {
  if (typeof v === "string") return maskEmails(v);
  if (depth > 4 || v === null || typeof v !== "object") return v;
  if (v instanceof Error) return maskEmails(`${v.name}: ${v.message}`);
  if (Array.isArray(v)) return v.map((x) => scrub(x, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = scrub(x, depth + 1);
  return out;
};
const g = globalThis as { __recouplyConsoleRedacted?: boolean };
if (!g.__recouplyConsoleRedacted) {
  g.__recouplyConsoleRedacted = true;
  for (const m of ["log", "info", "warn", "error", "debug"] as const) {
    const orig = console[m].bind(console);
    console[m] = (...args: unknown[]) => orig(...args.map((a) => scrub(a)));
  }
}
