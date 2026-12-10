import { expect, test } from "bun:test";
import { invoiceTermCategory, INVOICE_TERM_CREDITS } from "../src/lib/invoiceUsageAudit";

test("counted invoices are open or settled for the term", () => {
  expect(INVOICE_TERM_CREDITS).toBe(2);
  expect(invoiceTermCategory("Open", 100)).toBe("open");
  expect(invoiceTermCategory("PartiallyPaid", 50)).toBe("open");
  expect(invoiceTermCategory("Paid", 0)).toBe("settled");
  expect(invoiceTermCategory("Canceled", null)).toBe("settled");
  expect(invoiceTermCategory("Written_Off", 10)).toBe("settled");
  expect(invoiceTermCategory("Open", 0)).toBe("settled");
});
