import { describe, expect, test } from "bun:test";
import { PLAN_CONFIGS, CREDITS_PER_INVOICE, costPerCredit, savingsVsBase } from "../src/lib/subscriptionConfig";

describe("plan credit pricing", () => {
  test("invoice tracking is free and is not an AI-credit allowance", () => {
    expect(CREDITS_PER_INVOICE).toBe(0);
    expect(PLAN_CONFIGS.growth.invoiceLimit).toBe(-1);
  });
  test("cost per credit per plan", () => {
    expect(costPerCredit(PLAN_CONFIGS.launch)).toBe(0.98);
    expect(costPerCredit(PLAN_CONFIGS.starter)).toBe(0.66);
    expect(costPerCredit(PLAN_CONFIGS.growth)).toBe(0.6);
    expect(costPerCredit(PLAN_CONFIGS.professional)).toBe(0.47);
  });
  test("larger plans save per credit vs Launch", () => {
    expect(savingsVsBase(PLAN_CONFIGS.launch)).toBe(0);
    expect(savingsVsBase(PLAN_CONFIGS.starter)).toBe(33);
    expect(savingsVsBase(PLAN_CONFIGS.professional)).toBe(52);
  });
});

import { LIVE_CONTRACTS_PRICING } from "../src/lib/subscriptionConfig";
test("live-contract tracking is free", () => {
  expect(LIVE_CONTRACTS_PRICING.creditsPerContract).toBe(0);
  expect(PLAN_CONFIGS.growth.includedContracts).toBe(0);
});
