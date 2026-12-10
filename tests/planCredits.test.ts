import { describe, expect, test } from "bun:test";
import { PLAN_CONFIGS, CREDITS_PER_INVOICE, costPerCredit, savingsVsBase } from "../src/lib/subscriptionConfig";

describe("plan credit pricing", () => {
  test("each invoice uses 2 credits", () => {
    expect(CREDITS_PER_INVOICE).toBe(2);
    expect(PLAN_CONFIGS.growth.invoiceLimit).toBe(250);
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
