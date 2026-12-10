import { describe, expect, test } from "bun:test";
import { recordedMonthlyInvoiceCount, wasInvoiceActiveInMonth } from "../supabase/functions/_shared/monthlyInvoiceUsage";
import { invoiceActorLabel } from "../src/lib/invoiceUsageAudit";

describe("calendar-month invoice usage", () => {
  test("an invoice carried into a new month counts", () => {
    expect(wasInvoiceActiveInMonth({ created_at: "2026-11-10T10:00:00Z", status: "Open", amount_outstanding: 54 }, "2026-12")).toBe(true);
  });
  test.each(["Paid", "Settled", "Canceled", "Voided", "Credited", "WrittenOff"])("%s remains counted during its settlement month", (status) => {
    expect(wasInvoiceActiveInMonth({ created_at: "2026-11-10T10:00:00Z", status, payment_date: "2026-12-10", amount_outstanding: 0 }, "2026-12")).toBe(true);
  });
  test("settlement does not roll into the next month", () => {
    expect(wasInvoiceActiveInMonth({ created_at: "2026-11-10T10:00:00Z", status: "Paid", payment_date: "2026-12-10", amount_outstanding: 0 }, "2027-01")).toBe(false);
  });
  test("cleared invoices do not carry forward even if their status is still Open", () => {
    expect(wasInvoiceActiveInMonth({ created_at: "2026-11-10T10:00:00Z", status: "Open", amount_outstanding: 0 }, "2027-01")).toBe(false);
  });
  test("retries and repeated activity never count the same invoice twice", () => {
    expect(recordedMonthlyInvoiceCount([{ invoice_id: "one", month: "2026-12" }, { invoice_id: "one", month: "2026-12" }, { invoice_id: "two", month: "2026-12" }, { invoice_id: "old", month: "2026-11" }], "2026-12")).toBe(2);
  });
  test("automated settlement is not falsely attributed to the owner", () => {
    expect(invoiceActorLabel({ actor_id: null, actor_name: null, actor_kind: "system" })).toBe("Automated / system");
    expect(invoiceActorLabel({ actor_id: null, actor_name: null, actor_kind: "unknown" })).toBe("User not recorded");
  });
});