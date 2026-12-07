import { describe, it, expect } from "vitest";
import { computePortfolioRisk, riskTier } from "./portfolioRisk";

const acct = (o: any) => ({ id: o.id, total_open_balance: 0, payment_score: 50, max_days_past_due: 0, credit_limit: null, ...o });

describe("portfolio risk", () => {
  it("uses the same tier thresholds as the accounts table", () => {
    expect([riskTier(30), riskTier(55), riskTier(75), riskTier(76)]).toEqual(["low", "moderate", "elevated", "high"]);
  });

  it("counts elevated/high or 60+ days late balances as at-risk exposure", () => {
    const r = computePortfolioRisk([
      acct({ id: "a", total_open_balance: 1000, payment_score: 20 }),
      acct({ id: "b", total_open_balance: 1000, payment_score: 80 }),
      acct({ id: "c", total_open_balance: 2000, payment_score: 20, max_days_past_due: 75 }),
      acct({ id: "d", total_open_balance: 0, payment_score: 99 }),
    ]);
    expect(r.totalOpen).toBe(4000);
    expect(r.atRiskExposure).toBe(3000);
    expect(r.atRiskPct).toBe(75);
    expect(r.accountsWithBalance).toBe(3);
  });

  it("flags accounts over their credit limit and ranks top risk", () => {
    const r = computePortfolioRisk([
      acct({ id: "a", total_open_balance: 5000, credit_limit: 3000, payment_score: 40 }),
      acct({ id: "b", total_open_balance: 500, payment_score: 90 }),
    ]);
    expect(r.overLimitCount).toBe(1);
    expect(r.topAtRisk[0].id).toBe("a");
    expect(r.topAtRisk[0].reasons).toContain("Over credit limit");
  });
});
