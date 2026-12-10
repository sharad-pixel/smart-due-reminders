import { expect, test } from "bun:test";
import { allocateUsageCredits, PREPAID_CREDIT_RATE, OVERAGE_CREDIT_RATE } from "../supabase/functions/_shared/creditAllocation";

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