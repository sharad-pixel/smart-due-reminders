export const libraryIngestionModel = "google/gemini-3.8-flash" as const;
export const revenueTypes = ["one_time", "subscription", "usage", "milestone", "professional_services", "other"] as const;
export const recognitionMethods = ["point_in_time", "over_time_straight_line", "over_time_usage", "milestone", "percentage_completion"] as const;
export interface LibraryCandidate {
  name: string;
  description: string | null;
  sku: string | null;
  revenue_type: typeof revenueTypes[number] | null;
  recognition_method: typeof recognitionMethods[number] | null;
  performance_obligation: string | null;
  standalone_selling_price: number | null;
  currency: string | null;
  default_term_months: number | null;
  billing_frequency: string | null;
  confidence: number;
  evidence: { field: string; quote: string }[];
}
export interface QualityIssue { code: string; message: string; blocking: boolean }
export function candidateQuality(item: LibraryCandidate, sourceText: string | null, existing: { name: string; sku?: string | null }[] = []): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const add = (code: string, message: string, blocking = false) => issues.push({ code, message, blocking });
  if (!item.name.trim() || item.name.length > 200) add("name", "A name of 1–200 characters is required.", true);
  if (!item.revenue_type || !revenueTypes.includes(item.revenue_type)) add("revenue_type", "Select a revenue classification.", true);
  if (!item.recognition_method || !recognitionMethods.includes(item.recognition_method)) add("recognition_method", "Select a recognition method.", true);
  if (!item.currency || !/^[A-Z]{3}$/.test(item.currency)) add("currency", "Confirm a three-letter currency code.", true);
  if (item.standalone_selling_price !== null && (!Number.isFinite(item.standalone_selling_price) || item.standalone_selling_price < 0)) add("price", "SSP must be a non-negative amount.", true);
  if (item.default_term_months !== null && (!Number.isInteger(item.default_term_months) || item.default_term_months <= 0)) add("term", "Term must be a positive whole number of months.", true);
  if (!item.performance_obligation?.trim()) add("obligation", "Performance obligation is missing; assessment evidence is incomplete.");
  if (item.standalone_selling_price === null) add("missing_ssp", "No standalone selling price is evidenced; contract totals are not SSP.");
  else if (!item.evidence.some(e => e.field === "standalone_selling_price")) add("ssp_evidence", "SSP has no dedicated source quotation; confirm it independently.");
  if (item.confidence < 0.8) add("confidence", "Low-confidence extraction needs review.");
  const normalize = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  if (existing.some(e => normalize(e.name) === normalize(item.name) || (!!item.sku && !!e.sku && normalize(e.sku) === normalize(item.sku)))) add("duplicate", "A matching name or SKU already exists; deselect this item or change its identity.", true);
  if (!item.evidence.length) add("evidence", "No source quotations were supplied.");
  else if (sourceText !== null && item.evidence.some(e => !e.quote.trim() || !normalize(sourceText).includes(normalize(e.quote)))) add("unverified_evidence", "One or more quotations could not be verified against the source.", true);
  if (sourceText === null) add("document_evidence", "Check quotations against the original document before accepting.");
  return issues;
}
export function validateLibraryFile(file: { name: string; size: number }): string | null {
  if (!/\.(pdf|txt|csv|png|jpe?g)$/i.test(file.name)) return "Use a PDF, TXT, CSV, PNG or JPEG file.";
  if (file.size === 0 || file.size > 5 * 1024 * 1024) return "Files must be non-empty and no larger than 5MB.";
  return null;
}