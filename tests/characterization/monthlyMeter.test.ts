import { expect, test } from "bun:test";
import { recordedMonthlyInvoiceCount, wasInvoiceActiveInMonth } from "../../supabase/functions/_shared/monthlyInvoiceUsage";
test("H10 current distinct helper retains 10 opening plus 5 added despite retries", () => {
  const opening = Array.from({ length: 10 }, (_, i) => ({ invoice_id: `opening-${i}`, month: "2026-12" }));
  const added = Array.from({ length: 5 }, (_, i) => ({ invoice_id: `added-${i}`, month: "2026-12" }));
  expect(recordedMonthlyInvoiceCount([...opening, ...added, ...opening], "2026-12")).toBe(15);
});
test("M1 current legacy null balance is treated as active by history helper, unlike explicit zero", () => {
  const invoice = { created_at: "2026-11-10T00:00:00Z", status: "Open", amount_outstanding: null };
  expect(wasInvoiceActiveInMonth(invoice, "2026-12")).toBe(true);
  expect(wasInvoiceActiveInMonth({ ...invoice, amount_outstanding: 0 }, "2026-12")).toBe(false);
});
