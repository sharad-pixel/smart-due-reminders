import { describe, expect, it } from "vitest";
import { creditAllocation, summarizeCreditActivity } from "@/lib/billing/creditActivity";

const row = (o: Record<string, unknown>) => ({ id: Math.random().toString(), created_at: "2026-12-01T00:00:00Z", service: "ai_report_refresh", kind: "consume", delta: -1, ...o }) as never;

describe("credit activity", () => {
  it("term totals equal the sum of each row's plan, wallet and overage", () => {
    const rows = [
      row({ delta: -3, included_credits: 1, prepaid_credits: 1, overage_credits: 1 }),
      row({ delta: -2, included_credits: 2, prepaid_credits: 0, overage_credits: 0 }),
    ];
    const s = summarizeCreditActivity(rows, 1);
    expect(s).toMatchObject({ plan: 3, wallet: 1, overage: 1, used: 5, overageCost: 1 });
  });
  it("a correction moves an overage credit to plan credits without changing total use", () => {
    const rows = [
      row({ kind: "overage_accrue", delta: -1, overage_credits: null }),
      row({ kind: "adjustment", delta: 0, included_credits: 1, overage_credits: -1 }),
    ];
    expect(summarizeCreditActivity(rows)).toMatchObject({ plan: 1, overage: 0, used: 1 });
  });
  it("legacy overage rows count their spent credits as overage", () => {
    expect(creditAllocation(row({ kind: "overage_accrue", delta: -2 })).overage).toBe(2);
  });
  it("wallet purchases are not counted as usage", () => {
    expect(summarizeCreditActivity([row({ kind: "purchase", delta: 50 })])).toMatchObject({ used: 0, purchased: 50 });
  });
});
