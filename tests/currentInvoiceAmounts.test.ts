import { expect, test } from "bun:test";
import { currentInvoiceAmounts } from "../src/lib/currentInvoiceAmounts";
import { invoiceEditTotals } from "../src/lib/invoiceEditTotals";

test("the reported 11,520 revision cannot display the old 11,840 balance", () => {
  expect(currentInvoiceAmounts({ amount: 11520, amount_outstanding: 11840, status: "Open" })).toEqual({ total: 11520, outstanding: 11520 });
});
test("genuine partial payments and explicit zero balances remain intact", () => {
  expect(currentInvoiceAmounts({ amount: 11520, amount_outstanding: 10520, status: "PartiallyPaid" }).outstanding).toBe(10520);
  expect(currentInvoiceAmounts({ amount: 11520, amount_outstanding: 0, status: "Open" }).outstanding).toBe(0);
});
test("an amount-only revision saves the updated header total and balance", () => {
  const result = invoiceEditTotals({ productTotals: null, subtotal: 11520, tax: 0, feePercent: 0, originalTotal: 11840, outstanding: 11840, status: "Open" });
  expect(result.total).toBe(11520);
  expect(result.outstanding).toBe(11520);
});
test("a terminal invoice stays zero even when its legacy balance is nonzero", () => {
  expect(currentInvoiceAmounts({ amount: 11520, amount_outstanding: 11840, status: "Canceled" }).outstanding).toBe(0);
});