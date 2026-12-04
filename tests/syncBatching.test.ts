import { describe, expect, test } from "bun:test";
import {
  areLineItemsEqual,
  chunkArray,
  hasGoogleSheetPushChanges,
  hasStripeInvoiceChanged,
} from "../supabase/functions/_shared/syncBatching";

describe("syncBatching helpers", () => {
  test("chunkArray splits items into bounded batches", () => {
    expect(chunkArray([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunkArray([], 50)).toEqual([]);
  });

  test("hasStripeInvoiceChanged returns false when synced fields match and true when changed or overridden", () => {
    const base = {
      status: "Open",
      amount: 250,
      amount_outstanding: 250,
      due_date: "2026-12-15",
      subtotal: 250,
      debtor_id: "deb-1",
      stripe_invoice_id: "in_123",
      stripe_customer_id: "cus_123",
      stripe_hosted_url: "https://invoice.stripe.com/i/123",
      billing_period_start: "2026-12-01",
      billing_period_end: "2026-12-31",
      billing_frequency: "monthly",
      has_local_overrides: false,
    };

    expect(hasStripeInvoiceChanged(base, { ...base })).toBe(false);
    expect(hasStripeInvoiceChanged(base, { ...base, amount_outstanding: 100 })).toBe(true);
    expect(hasStripeInvoiceChanged(base, { ...base, status: "Paid" })).toBe(true);
    expect(hasStripeInvoiceChanged({ ...base, has_local_overrides: true }, { ...base })).toBe(true);
  });

  test("source detail changes are not skipped while sync timestamps are ignored", () => {
    const base = { status: "Paid", amount: 250, product_description: "Original", currency: "USD", payment_date: "2026-12-01", last_synced_at: "old" };
    expect(hasStripeInvoiceChanged(base, { ...base, last_synced_at: "new" })).toBe(false);
    expect(hasStripeInvoiceChanged(base, { ...base, product_description: "Updated" })).toBe(true);
    expect(hasStripeInvoiceChanged(base, { ...base, currency: "CAD" })).toBe(true);
    expect(hasStripeInvoiceChanged(base, { ...base, payment_date: "2026-12-02" })).toBe(true);
  });

  test("areLineItemsEqual detects identical vs modified line items regardless of order", () => {
    const existing = [
      { description: "Plan B", quantity: 1, unit_price: 50, line_total: 50, sort_order: 1, billing_period: "2026-12-01 → 2026-12-31" },
      { description: "Plan A", quantity: 2, unit_price: 100, line_total: 200, sort_order: 0, billing_period: "2026-12-01 → 2026-12-31" },
    ];
    const incomingSame = [
      { description: "Plan A", quantity: 2, unit_price: 100, line_total: 200, sort_order: 0, billing_period: "2026-12-01 → 2026-12-31" },
      { description: "Plan B", quantity: 1, unit_price: 50, line_total: 50, sort_order: 1, billing_period: "2026-12-01 → 2026-12-31" },
    ];
    const incomingChanged = [
      { description: "Plan A", quantity: 3, unit_price: 100, line_total: 300, sort_order: 0, billing_period: "2026-12-01 → 2026-12-31" },
      { description: "Plan B", quantity: 1, unit_price: 50, line_total: 50, sort_order: 1, billing_period: "2026-12-01 → 2026-12-31" },
    ];

    expect(areLineItemsEqual(existing, incomingSame)).toBe(true);
    expect(areLineItemsEqual(existing, incomingChanged)).toBe(false);
  });

  test("hasGoogleSheetPushChanges detects nested incremental push changes", () => {
    expect(hasGoogleSheetPushChanges({ updated: 0, added: 0, removed: 0, unchanged: 42 })).toBe(false);
    expect(hasGoogleSheetPushChanges({
      openResult: { updated: 0, added: 0, removed: 0, unchanged: 10 },
      paidResult: { updated: 0, added: 0, removed: 0, unchanged: 100 },
    })).toBe(false);
    expect(hasGoogleSheetPushChanges({
      openResult: { updated: 0, added: 1, removed: 0, unchanged: 10 },
      paidResult: { updated: 0, added: 0, removed: 0, unchanged: 100 },
    })).toBe(true);
  });
});