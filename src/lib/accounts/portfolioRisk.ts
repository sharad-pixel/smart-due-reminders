// Portfolio-level risk rules for the Accounts page. Risk score: higher = riskier (matches account table colors).
export type RiskTier = "low" | "moderate" | "elevated" | "high";

export interface RiskAccountInput {
  id: string;
  company_name?: string | null;
  name?: string | null;
  total_open_balance: number | null;
  payment_score: number | null;
  max_days_past_due: number | null;
  credit_limit: number | null;
  email_status?: string | null;
  is_archived?: boolean | null;
}

export const TIER_LABEL: Record<RiskTier, string> = { low: "Low", moderate: "Moderate", elevated: "Elevated", high: "High" };

export const riskTier = (score: number | null | undefined): RiskTier => {
  const s = score ?? 50;
  if (s <= 30) return "low";
  if (s <= 55) return "moderate";
  if (s <= 75) return "elevated";
  return "high";
};

export const riskReasons = (a: RiskAccountInput): string[] => {
  const r: string[] = [];
  const bal = a.total_open_balance || 0;
  const dpd = a.max_days_past_due || 0;
  if (dpd > 90) r.push(`${dpd} days past due`);
  else if (dpd > 60) r.push(`${dpd} days past due`);
  if (a.credit_limit && a.credit_limit > 0 && bal > a.credit_limit) r.push("Over credit limit");
  if (a.email_status && ["bounced", "complained", "invalid"].includes(a.email_status)) r.push("Email not reachable");
  if (riskTier(a.payment_score) === "high") r.push("High risk score");
  return r;
};

export interface PortfolioRisk {
  totalOpen: number;
  accountsWithBalance: number;
  weightedScore: number | null;
  atRiskExposure: number;
  atRiskPct: number;
  overLimitCount: number;
  unreachableCount: number;
  tiers: Record<RiskTier, { count: number; balance: number }>;
  topAtRisk: (RiskAccountInput & { exposure: number; tier: RiskTier; reasons: string[] })[];
}

export function computePortfolioRisk(accounts: RiskAccountInput[], topN = 5): PortfolioRisk {
  const tiers: PortfolioRisk["tiers"] = {
    low: { count: 0, balance: 0 }, moderate: { count: 0, balance: 0 },
    elevated: { count: 0, balance: 0 }, high: { count: 0, balance: 0 },
  };
  let totalOpen = 0, weighted = 0, atRisk = 0, overLimit = 0, unreachable = 0, withBal = 0;
  const scored: PortfolioRisk["topAtRisk"] = [];

  for (const a of accounts) {
    if (a.is_archived) continue;
    const bal = Math.max(0, a.total_open_balance || 0);
    if (bal <= 0) continue;
    withBal++;
    const tier = riskTier(a.payment_score);
    tiers[tier].count++;
    tiers[tier].balance += bal;
    totalOpen += bal;
    weighted += bal * (a.payment_score ?? 50);
    const reasons = riskReasons(a);
    const isAtRisk = tier === "high" || tier === "elevated" || (a.max_days_past_due || 0) > 60;
    if (isAtRisk) atRisk += bal;
    if (a.credit_limit && a.credit_limit > 0 && bal > a.credit_limit) overLimit++;
    if (reasons.includes("Email not reachable")) unreachable++;
    // exposure = balance weighted by risk score and lateness
    const exposure = bal * ((a.payment_score ?? 50) / 100) * (1 + Math.min(a.max_days_past_due || 0, 180) / 180);
    if (isAtRisk || reasons.length) scored.push({ ...a, exposure, tier, reasons });
  }
  scored.sort((x, y) => y.exposure - x.exposure);
  return {
    totalOpen,
    accountsWithBalance: withBal,
    weightedScore: totalOpen > 0 ? Math.round(weighted / totalOpen) : null,
    atRiskExposure: atRisk,
    atRiskPct: totalOpen > 0 ? Math.round((atRisk / totalOpen) * 100) : 0,
    overLimitCount: overLimit,
    unreachableCount: unreachable,
    tiers,
    topAtRisk: scored.slice(0, topN),
  };
}
