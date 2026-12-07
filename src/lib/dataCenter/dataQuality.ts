// Pre-import data quality checkpoints for Data Center uploads.
// Pure functions so the rules can be unit-tested and reused by the AI assessment.

export type ImportFileType = "invoice_aging" | "payments" | "accounts";
export type IssueSeverity = "blocker" | "warning";

export interface QualityIssue {
  check: string;
  label: string;
  severity: IssueSeverity;
}

export interface ExistingReferences {
  accountIds?: Set<string>;
  invoiceRefs?: Set<string>; // Recouply invoice IDs (upper-cased)
  invoiceNumbers?: Set<string>; // invoice numbers (upper-cased)
}

export interface QualityReport {
  totalRows: number;
  score: number; // 0-100
  rowIssues: Record<number, QualityIssue[]>;
  blockingRows: number[];
  warningRows: number;
  checkCounts: Record<string, { label: string; severity: IssueSeverity; count: number }>;
  outreachReadyPct: number | null; // invoices/accounts
  matchReadyPct: number | null; // payments
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const parseAmount = (v: unknown): number | null => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  let s = String(v).trim();
  const negative = /^\(.*\)$/.test(s) || s.startsWith("-");
  s = s.replace(/[()\s$€£,]/g, "").replace(/^-/, "").replace(/[A-Za-z]{3}$/, "");
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const n = parseFloat(s);
  return negative ? -n : n;
};

export const parseDate = (v: unknown): Date | null => {
  if (v == null || v === "") return null;
  if (typeof v === "number") {
    // Excel serial date
    if (v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000));
    return null;
  }
  const s = String(v).trim();
  const d = new Date(s);
  if (isNaN(d.getTime())) return null;
  const y = d.getUTCFullYear();
  if (y < 1990 || y > 2100) return null;
  return d;
};

const isBlank = (v: unknown) => v == null || String(v).trim() === "";
const norm = (v: unknown) => String(v ?? "").trim().toUpperCase();

const REQUIRED: Record<ImportFileType, string[]> = {
  invoice_aging: ["recouply_account_id", "invoice_number", "amount_original", "invoice_date", "due_date"],
  payments: ["payment_amount", "payment_date"],
  accounts: ["company_name", "contact_email"],
};

/**
 * @param mappings fieldKey -> file column
 */
export function runQualityChecks(
  rows: Record<string, unknown>[],
  mappings: Record<string, string>,
  fileType: ImportFileType,
  existing: ExistingReferences = {},
  today: Date = new Date(),
): QualityReport {
  const get = (row: Record<string, unknown>, key: string) =>
    mappings[key] ? row[mappings[key]] : undefined;
  const rowIssues: Record<number, QualityIssue[]> = {};
  const checkCounts: QualityReport["checkCounts"] = {};
  const add = (i: number, check: string, label: string, severity: IssueSeverity) => {
    (rowIssues[i] ||= []).push({ check, label, severity });
    checkCounts[check] ||= { label, severity, count: 0 };
    checkCounts[check].count++;
  };

  const seen = new Map<string, number>();
  let outreachReady = 0;
  let matchReady = 0;

  rows.forEach((row, i) => {
    for (const key of REQUIRED[fileType]) {
      if (mappings[key] && isBlank(get(row, key))) add(i, `missing_${key}`, `Missing ${key.replace(/_/g, " ")}`, "blocker");
    }

    const emailKey = fileType === "accounts" ? "contact_email" : "customer_email";
    const email = get(row, emailKey);
    const emailValid = !isBlank(email) && EMAIL_RE.test(String(email).trim());
    if (!isBlank(email) && !emailValid) add(i, "invalid_email", "Invalid email address", "warning");

    if (fileType === "invoice_aging") {
      const amt = parseAmount(get(row, "amount_original"));
      if (!isBlank(get(row, "amount_original")) && amt === null) add(i, "bad_amount", "Amount is not a number", "blocker");
      else if (amt !== null && amt <= 0) add(i, "nonpositive_amount", "Amount is zero or negative", "warning");
      const out = parseAmount(get(row, "amount_outstanding"));
      if (amt !== null && out !== null && out > amt + 0.005) add(i, "balance_exceeds_amount", "Balance is higher than invoice amount", "warning");

      const inv = parseDate(get(row, "invoice_date"));
      const due = parseDate(get(row, "due_date"));
      if (!isBlank(get(row, "invoice_date")) && !inv) add(i, "bad_invoice_date", "Invoice date can't be read", "blocker");
      if (!isBlank(get(row, "due_date")) && !due) add(i, "bad_due_date", "Due date can't be read", "blocker");
      if (inv && due && due.getTime() < inv.getTime()) add(i, "due_before_invoice", "Due date is before invoice date", "warning");

      const num = norm(get(row, "invoice_number"));
      if (num) {
        if (seen.has(num)) add(i, "duplicate_invoice", "Duplicate invoice number in file", "blocker");
        else seen.set(num, i);
      }
      const raid = norm(get(row, "recouply_account_id"));
      const raidKnown = !existing.accountIds || (raid !== "" && existing.accountIds.has(raid));
      if (raid && existing.accountIds && !raidKnown) add(i, "unknown_account", "Account ID not found in Recouply", "blocker");
      if ((raid && raidKnown) || emailValid) outreachReady++;
    }

    if (fileType === "payments") {
      const amt = parseAmount(get(row, "payment_amount"));
      if (!isBlank(get(row, "payment_amount")) && amt === null) add(i, "bad_amount", "Payment amount is not a number", "blocker");
      else if (amt !== null && amt <= 0) add(i, "nonpositive_amount", "Payment amount is zero or negative", "blocker");
      const pd = parseDate(get(row, "payment_date"));
      if (!isBlank(get(row, "payment_date")) && !pd) add(i, "bad_payment_date", "Payment date can't be read", "blocker");
      else if (pd && pd.getTime() > today.getTime() + 86400000) add(i, "future_payment", "Payment date is in the future", "warning");

      const ref = norm(get(row, "recouply_invoice_id"));
      const num = norm(get(row, "payment_invoice_number"));
      if (!ref && !num) add(i, "no_invoice_ref", "No invoice reference to match against", "warning");
      else {
        const known =
          (ref && existing.invoiceRefs?.has(ref)) || (num && existing.invoiceNumbers?.has(num));
        const checked = existing.invoiceRefs || existing.invoiceNumbers;
        if (checked && !known) add(i, "unmatched_invoice", "Invoice reference not found — will need review", "warning");
        if (!checked || known) matchReady++;
      }
      const dupKey = `${ref || num}|${amt}|${pd?.toISOString().slice(0, 10)}`;
      if ((ref || num) && amt !== null) {
        if (seen.has(dupKey)) add(i, "duplicate_payment", "Same payment appears twice in file", "warning");
        else seen.set(dupKey, i);
      }
    }

    if (fileType === "accounts") {
      const key = emailValid ? norm(email) : norm(get(row, "company_name"));
      if (key) {
        if (seen.has(key)) add(i, "duplicate_account", "Duplicate account in file", "warning");
        else seen.set(key, i);
      }
      if (emailValid) outreachReady++;
    }
  });

  const blockingRows: number[] = [];
  let warningRows = 0;
  for (const [idx, issues] of Object.entries(rowIssues)) {
    if (issues.some((x) => x.severity === "blocker")) blockingRows.push(Number(idx));
    else warningRows++;
  }
  blockingRows.sort((a, b) => a - b);

  const total = rows.length;
  const score = total === 0 ? 0 : Math.max(0, Math.round(100 - ((blockingRows.length + warningRows * 0.4) / total) * 100));
  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));

  return {
    totalRows: total,
    score,
    rowIssues,
    blockingRows,
    warningRows,
    checkCounts,
    outreachReadyPct: fileType === "payments" ? null : pct(outreachReady),
    matchReadyPct: fileType === "payments" ? pct(matchReady) : null,
  };
}
