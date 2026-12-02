import { assertEquals } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import { formatInvoiceDate, formatInvoicePeriod } from "../../../src/lib/invoicePeriod.ts";

Deno.test("formatInvoiceDate keeps YYYY-MM-DD dates in UTC without day shift", () => {
  assertEquals(formatInvoiceDate("2026-11-01"), "11/01/2026");
  assertEquals(formatInvoiceDate("2026-11-30"), "11/30/2026");
  assertEquals(formatInvoiceDate(null), null);
});

Deno.test("formatInvoicePeriod formats full, start-only, end-only, and empty periods", () => {
  assertEquals(formatInvoicePeriod("2026-11-01", "2026-11-30"), "11/01/2026 – 11/30/2026");
  assertEquals(formatInvoicePeriod("2026-11-01", null), "From 11/01/2026");
  assertEquals(formatInvoicePeriod(null, "2026-11-30"), "Through 11/30/2026");
  assertEquals(formatInvoicePeriod(null, null), null);
});