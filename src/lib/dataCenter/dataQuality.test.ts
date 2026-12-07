import { describe, it, expect } from "vitest";
import { runQualityChecks, parseAmount } from "./dataQuality";

const invMap = { recouply_account_id: "RAID", invoice_number: "Inv", amount_original: "Amt", invoice_date: "Date", due_date: "Due", customer_email: "Email" };
const good = { RAID: "RCPLY-1", Inv: "A1", Amt: "$1,000.00", Date: "2026-01-01", Due: "2026-01-31", Email: "ap@acme.com" };

describe("data quality checkpoints", () => {
  it("parses currency strings and parentheses negatives", () => {
    expect(parseAmount("$1,250.50")).toBe(1250.5);
    expect(parseAmount("(20)")).toBe(-20);
    expect(parseAmount("abc")).toBeNull();
  });

  it("blocks duplicate invoice numbers and unknown accounts", () => {
    const r = runQualityChecks([good, { ...good }, { ...good, Inv: "A2", RAID: "NOPE" }], invMap, "invoice_aging", { accountIds: new Set(["RCPLY-1"]) });
    expect(r.blockingRows).toEqual([1, 2]);
    expect(r.checkCounts.duplicate_invoice.count).toBe(1);
    expect(r.checkCounts.unknown_account.count).toBe(1);
  });

  it("warns when due date precedes invoice date without blocking", () => {
    const r = runQualityChecks([{ ...good, Due: "2025-12-01" }], invMap, "invoice_aging");
    expect(r.blockingRows).toEqual([]);
    expect(r.checkCounts.due_before_invoice.count).toBe(1);
  });

  it("measures payment match readiness against known invoices", () => {
    const map = { payment_amount: "Amt", payment_date: "Date", payment_invoice_number: "Inv" };
    const rows = [{ Amt: "100", Date: "2026-01-05", Inv: "A1" }, { Amt: "50", Date: "2026-01-05", Inv: "ZZ" }, { Amt: "0", Date: "2026-01-05", Inv: "A1" }];
    const r = runQualityChecks(rows, map, "payments", { invoiceNumbers: new Set(["A1"]) }, new Date("2026-02-01"));
    expect(r.matchReadyPct).toBe(67);
    expect(r.checkCounts.unmatched_invoice.count).toBe(1);
    expect(r.blockingRows).toEqual([2]);
  });
});
