import { expect, test } from "bun:test";
import { allocateUsageCredits, remainingAiPlanCredits, PREPAID_CREDIT_RATE, OVERAGE_CREDIT_RATE } from "../supabase/functions/_shared/creditAllocation";

test("included credits are used before prepaid credits", () => {
  expect(allocateUsageCredits(30, 50, 100)).toEqual({ includedUsed: 30, prepaidUsed: 0, overage: 0, remainingBalance: 100 });
});
test("available credits cover usage before any overages", () => {
  expect(allocateUsageCredits(30, 5, 100)).toEqual({ includedUsed: 5, prepaidUsed: 25, overage: 0, remainingBalance: 75 });
});
test("partial balance is exhausted and only the remainder becomes overage", () => {
  expect(allocateUsageCredits(30, 5, 10)).toEqual({ includedUsed: 5, prepaidUsed: 10, overage: 15, remainingBalance: 0 });
});
test("prepaid credits save 20 percent against the on-demand dollar rate", () => {
  expect(100 * PREPAID_CREDIT_RATE).toBe(80);
  expect(100 * OVERAGE_CREDIT_RATE - 100 * PREPAID_CREDIT_RATE).toBe(20);
});
test("one-credit AI refresh spends remaining plan credits before wallet or overage", () => {
  expect(allocateUsageCredits(1, remainingAiPlanCredits(50, 2), 10)).toEqual({ includedUsed: 1, prepaidUsed: 0, overage: 0, remainingBalance: 10 });
});
test("one credit per OCR page uses plan, then partial wallet, then only uncovered overage", () => {
  expect(allocateUsageCredits(3, remainingAiPlanCredits(50, 49), 1)).toEqual({ includedUsed: 1, prepaidUsed: 1, overage: 1, remainingBalance: 0 });
});
test("invoice tracking cannot consume credits reserved for AI reports", () => {
  expect(remainingAiPlanCredits(50, 2)).toBe(48);
  expect(allocateUsageCredits(2, remainingAiPlanCredits(50, 2), 1).overage).toBe(0);
});