export const BUSINESS_INDUSTRIES = [
  "Accounting & Finance",
  "Advertising & Marketing",
  "Agriculture",
  "Automotive",
  "Construction",
  "Consulting",
  "E-commerce",
  "Education",
  "Energy & Utilities",
  "Engineering",
  "Food & Beverage",
  "Healthcare",
  "Hospitality & Travel",
  "Insurance",
  "IT & Technology",
  "Legal Services",
  "Logistics & Transportation",
  "Manufacturing",
  "Media & Entertainment",
  "Nonprofit",
  "Professional Services",
  "Real Estate",
  "Retail",
  "SaaS / Software",
  "Staffing & Recruiting",
  "Telecommunications",
  "Wholesale & Distribution",
  "Other",
] as const;

export interface CreditCompanyProfile {
  company_name: string;
  industry: string;
  employee_count_range: string;
  employee_estimate_detail: string;
  annual_revenue_range: string;
  annual_revenue_detail: string;
  headquarters: string;
  founded_year: string;
  ownership_type: string;
  business_model: string;
  public_summary: string;
}

export interface CreditAssessmentDetails {
  recommended_credit_limit: number;
  credit_risk_rating: "Low" | "Moderate" | "Elevated" | "High";
  confidence: "High" | "Medium" | "Low";
  recommended_payment_terms: string;
  rationale: string;
  positive_signals: string[];
  risk_factors: string[];
  expansion_guidance: string;
  disclaimer: string;
}

export interface CreditAssessmentRecord {
  domain: string;
  assessed_at: string;
  website_verified: boolean;
  pages_analyzed: string[];
  fetch_notes?: string;
  company_profile: CreditCompanyProfile;
  credit_assessment: CreditAssessmentDetails;
}

export interface CreditUtilizationMetrics {
  creditLimit: number | null;
  openBalance: number;
  projectedBalance: number;
  availableCredit: number | null;
  utilizationPct: number | null;
  projectedUtilizationPct: number | null;
  isOverLimit: boolean;
  exceedsOnExpansion: boolean;
  overLimitAmount: number;
  status: "unconfigured" | "healthy" | "warning" | "critical";
}

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
  "mail.com",
  "gmx.com",
]);

export function parseCreditLimitInput(raw: string): { value: number | null; error: string | null } {
  const trimmed = raw.trim().replace(/[$,\s]/g, "");
  if (!trimmed) {
    return { value: null, error: null };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return { value: null, error: "Enter a valid non-negative dollar amount (up to 2 decimal places)." };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) {
    return { value: null, error: "Credit limit cannot be negative." };
  }
  if (num > 1_000_000_000) {
    return { value: null, error: "Credit limit exceeds maximum supported value ($1,000,000,000)." };
  }
  return { value: Math.round(num * 100) / 100, error: null };
}

export function calculateCreditUtilization(
  openBalance: number,
  creditLimit: number | null | undefined,
  proposedExpansion = 0,
): CreditUtilizationMetrics {
  const safeOpen = Math.max(0, Number(openBalance) || 0);
  const safeExpansion = Math.max(0, Number(proposedExpansion) || 0);
  const projectedBalance = safeOpen + safeExpansion;
  const hasLimit = creditLimit != null && Number.isFinite(Number(creditLimit)) && Number(creditLimit) > 0;
  const limit = hasLimit ? Number(creditLimit) : null;

  if (limit === null) {
    return {
      creditLimit: null,
      openBalance: safeOpen,
      projectedBalance,
      availableCredit: null,
      utilizationPct: null,
      projectedUtilizationPct: null,
      isOverLimit: false,
      exceedsOnExpansion: false,
      overLimitAmount: 0,
      status: "unconfigured",
    };
  }

  const utilizationPct = Math.round((safeOpen / limit) * 100);
  const projectedUtilizationPct = Math.round((projectedBalance / limit) * 100);
  const availableCredit = Math.round((limit - safeOpen) * 100) / 100;
  const isOverLimit = safeOpen > limit;
  const exceedsOnExpansion = projectedBalance > limit;
  const overLimitAmount = exceedsOnExpansion
    ? Math.round((projectedBalance - limit) * 100) / 100
    : 0;

  let status: CreditUtilizationMetrics["status"] = "healthy";
  if (isOverLimit || utilizationPct >= 100) {
    status = "critical";
  } else if (utilizationPct >= 80) {
    status = "warning";
  }

  return {
    creditLimit: limit,
    openBalance: safeOpen,
    projectedBalance,
    availableCredit,
    utilizationPct,
    projectedUtilizationPct,
    isOverLimit,
    exceedsOnExpansion,
    overLimitAmount,
    status,
  };
}

export function suggestDomainFromEmail(email: string | null | undefined): string | null {
  if (!email || !email.includes("@")) return null;
  const domain = email.trim().toLowerCase().split("@").pop()?.replace(/\.$/, "") || "";
  if (!domain || !domain.includes(".") || FREE_EMAIL_DOMAINS.has(domain)) {
    return null;
  }
  return domain;
}

export function cleanDomainInput(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0]
    .toLowerCase();
}

export function parseCreditAssessmentData(raw: unknown): CreditAssessmentRecord | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.domain !== "string" ||
    typeof obj.assessed_at !== "string" ||
    !obj.company_profile ||
    typeof obj.company_profile !== "object" ||
    !obj.credit_assessment ||
    typeof obj.credit_assessment !== "object"
  ) {
    return null;
  }
  return obj as unknown as CreditAssessmentRecord;
}