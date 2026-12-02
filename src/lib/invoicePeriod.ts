const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function formatInvoiceDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  const isDateOnly = DATE_ONLY_RE.test(dateStr.trim());
  return parsed.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    ...(isDateOnly ? { timeZone: "UTC" } : {}),
  });
}

export function formatInvoicePeriod(
  start: string | null | undefined,
  end: string | null | undefined
): string | null {
  const startFmt = formatInvoiceDate(start);
  const endFmt = formatInvoiceDate(end);
  if (startFmt && endFmt) return `${startFmt} – ${endFmt}`;
  if (startFmt) return `From ${startFmt}`;
  if (endFmt) return `Through ${endFmt}`;
  return null;
}