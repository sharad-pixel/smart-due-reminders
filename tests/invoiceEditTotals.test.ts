import { describe, expect, test } from "bun:test";
import { invoiceEditTotals } from "../src/lib/invoiceEditTotals";

const base = { productTotals: [100, 50], subtotal: 999, tax: 15, feePercent: 2.9, originalTotal: 120, outstanding: 80, status: "PartiallyPaid" };
describe("edited invoice ties to saved products", () => {
  test("products plus preserved tax and processing fee tie to total and partial balance", () => {
    expect(invoiceEditTotals(base)).toEqual({ subtotal: 150, tax: 15, feePercent: 2.9, fee: 4.35, total: 169.35, outstanding: 129.35 });
  });
  test("adding and removing products recalculates the total, including removal of the last product", () => {
    expect(invoiceEditTotals({ ...base, productTotals: [100, 50, 25] }).total).toBe(195.08);
    expect(invoiceEditTotals({ ...base, productTotals: [100] }).total).toBe(117.9);
    expect(invoiceEditTotals({ ...base, productTotals: [] }).subtotal).toBe(0);
  });
  test("subtotal-only invoices retain tax rather than dropping it", () => {
    expect(invoiceEditTotals({ ...base, productTotals: null, subtotal: 200 }).total).toBe(220.8);
  });
  test("rounds each saved product before summing", () => {
    expect(invoiceEditTotals({ ...base, productTotals: [0.335, 0.335], tax: 0, feePercent: 0 }).total).toBe(0.68);
  });
  test("fixed fee rows stay separate from the products subtotal", () => {
    expect(invoiceEditTotals({ ...base, feePercent: 0, fixedFee: 7 }).total).toBe(172);
  });
  test.each(["Paid", "Settled", "Canceled", "Voided", "Credited", "WrittenOff"])("%s invoices remain zero outstanding after an edit", status => {
    expect(invoiceEditTotals({ ...base, status, outstanding: 0 }).outstanding).toBe(0);
  });
  test("an edit below already-applied amounts cannot create a negative balance", () => {
    expect(invoiceEditTotals({ ...base, productTotals: [10], tax: 0, feePercent: 0 }).outstanding).toBe(0);
  });
});