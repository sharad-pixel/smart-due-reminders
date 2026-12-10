import { describe, expect, test } from "bun:test";
import { billingUsageDisplay } from "../src/lib/billingUsageDisplay";

const base = { planName: "professional", adminOverride: false, allowance: 1500, includedUsed: 72, overageCredits: 7 };

describe("billing usage presentation", () => {
  test("admin override preserves the actual 1500-credit allowance and disables upgrade prompts", () => {
    const result = billingUsageDisplay({ ...base, adminOverride: true });
    expect(result.remaining).toBe(1428);
    expect(result.showUpgrade).toBe(false);
    expect(result.unlimited).toBe(false);
  });
  test("7 recorded overages cannot mark 72 of 1500 credits as over limit", () => {
    expect(billingUsageDisplay(base).overLimit).toBe(false);
  });
  test("exhausted allowance and uncovered usage is over limit for paid plans", () => {
    const result = billingUsageDisplay({ ...base, includedUsed: 1500 });
    expect(result.overLimit).toBe(true);
    expect(result.showUpgrade).toBe(true);
  });
  test("wallet-covered usage does not trigger an over-limit warning", () => {
    expect(billingUsageDisplay({ ...base, includedUsed: 1500, overageCredits: 0 }).overLimit).toBe(false);
  });
  test("both supported unlimited allowances suppress quota warnings", () => {
    for (const allowance of [-1, "Unlimited"]) {
      const result = billingUsageDisplay({ ...base, allowance });
      expect(result.overLimit).toBe(false);
      expect(result.showUpgrade).toBe(false);
      expect(result.remaining).toBeNull();
    }
  });
  test("zero allowance never produces an invalid progress percentage", () => {
    expect(billingUsageDisplay({ ...base, allowance: 0 }).percentUsed).toBe(0);
  });
});