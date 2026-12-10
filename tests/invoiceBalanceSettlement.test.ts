import { describe, expect, test } from "bun:test";
import { getOpenBalance } from "../src/lib/agingBuckets";
import {
  getStripeOutstandingMinor,
  isTerminalStripeInvoiceStatus,
} from "../supabase/functions/_shared/stripeInvoiceBalances";

describe("settled invoice balances", () => {
  test("an explicit zero invoice balance is never replaced by its original amount", () => {
    expect(getOpenBalance({ amount: 54, amount_outstanding: 0 })).toBe(0);
    expect(getOpenBalance({ amount: 54, amount_outstanding: null })).toBe(54);
  });

  test.each(["paid", "void", "uncollectible"])(
    "Stripe %s invoices are terminal and have zero outstanding minor units",
    (status) => {
      expect(isTerminalStripeInvoiceStatus(status)).toBe(true);
      expect(getStripeOutstandingMinor(status, 4_000)).toBe(0);
    },
  );

  test("a genuinely open Stripe invoice retains its remaining balance", () => {
    expect(isTerminalStripeInvoiceStatus("open")).toBe(false);
    expect(getStripeOutstandingMinor("open", 400)).toBe(400);
  });

  test("a Stripe invoice settled externally with less cash than its face value is still terminal", () => {
    const stripeInvoice = { status: "paid", amount_due: 5_400, amount_paid: 5_000, amount_remaining: 0 };
    expect(isTerminalStripeInvoiceStatus(stripeInvoice.status)).toBe(true);
    expect(getStripeOutstandingMinor(stripeInvoice.status, stripeInvoice.amount_remaining)).toBe(0);
  });
});

