import { expect, test } from "bun:test";
import { accountInvoiceBalance, summarizeAccountInvoices } from "../src/lib/accounts/accountInvoiceBalances";

test("Prolim totals the 7,360 open invoice and the revised 11,520 invoice, not 11,840", () => {
  const summary = summarizeAccountInvoices([
    { debtor_id: "prolim", amount: 7360, amount_outstanding: null, status: "Open" },
    { debtor_id: "prolim", amount: 11520, amount_outstanding: 11840, status: "Open" },
    { debtor_id: "prolim", amount: 6400, amount_outstanding: 0, status: "Canceled" },
    { debtor_id: "prolim", amount: 11200, amount_outstanding: 0, status: "Canceled" },
  ]);
  expect(summary.get("prolim")).toEqual({ balance: 18880, count: 2 });
});

test("partial payments and explicit zero balances are preserved", () => {
  expect(accountInvoiceBalance({ amount: 11520, amount_outstanding: 10520, status: "PartiallyPaid" })).toBe(10520);
  expect(accountInvoiceBalance({ amount: 11520, amount_outstanding: 0, status: "Open" })).toBe(0);
});

test("settled, disputed and archived invoices never contribute to open balances", () => {
  for (const status of ["Paid", "Settled", "Canceled", "Voided", "Credited", "WrittenOff", "Disputed"]) {
    expect(accountInvoiceBalance({ amount: 100, amount_outstanding: 100, status })).toBe(0);
  }
  expect(accountInvoiceBalance({ amount: 100, amount_outstanding: 100, status: "Open", is_archived: true })).toBe(0);
});

test("accounts remain separate and repeated reads return identical totals", () => {
  const invoices = [
    { debtor_id: "a", amount: 20.15, status: "Open" },
    { debtor_id: "a", amount: 10.10, status: "InPaymentPlan" },
    { debtor_id: "b", amount: 99, status: "Open" },
  ];
  const first = summarizeAccountInvoices(invoices);
  expect(first.get("a")).toEqual({ balance: 30.25, count: 2 });
  expect(first.get("b")).toEqual({ balance: 99, count: 1 });
  expect(summarizeAccountInvoices(invoices)).toEqual(first);
});