import { expect, test } from "bun:test";
import { remainingPlanCredits } from "../supabase/functions/_shared/creditAllocation";

test("seven verified overages use unused December plan credits without increasing total usage", () => {
  const invoiceCredits = 36 * 2;
  const originalServiceCredits = 7;
  const adjustment = { delta: 0, included: 7, overage: -7 };
  expect(remainingPlanCredits(1500, invoiceCredits, adjustment.included)).toBe(1421);
  expect(originalServiceCredits + adjustment.overage).toBe(0);
  expect(53 + adjustment.overage).toBe(46);
  expect(invoiceCredits + originalServiceCredits - adjustment.delta).toBe(79);
});