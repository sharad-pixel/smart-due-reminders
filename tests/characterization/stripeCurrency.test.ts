import { expect, test } from "bun:test";
import { getStripeOutstandingMinor } from "../../supabase/functions/_shared/stripeInvoiceBalances";
test("H5 balance helper deliberately returns minor units without currency scaling", () => {
  expect(getStripeOutstandingMinor("open", 10000)).toBe(10000);
  expect(getStripeOutstandingMinor("paid", 10000)).toBe(0);
  expect(getStripeOutstandingMinor("void", 10000)).toBe(0);
});
