import { describe, it, expect } from "vitest";
import { isClosedInvoiceStatus, tasksForClosedInvoices } from "./closedInvoiceTasks";

describe("closed invoice tasks", () => {
  it("treats paid, settled, canceled, voided, written off and credited as closed", () => {
    for (const s of ["Paid", "Settled", "Canceled", "cancelled", "Voided", "void", "WrittenOff", "Credited"]) expect(isClosedInvoiceStatus(s)).toBe(true);
  });
  it("keeps open-type statuses open", () => {
    for (const s of ["Open", "PartiallyPaid", "partially_paid", "InPaymentPlan", "Disputed", "FinalInternalCollections", null]) expect(isClosedInvoiceStatus(s)).toBe(false);
  });
  it("selects only active tasks on closed invoices, optionally within a selection", () => {
    const tasks = [
      { id: "a", status: "open", invoices: { status: "Paid" } },
      { id: "b", status: "done", invoices: { status: "Paid" } },
      { id: "c", status: "in_progress", invoices: { status: "Open" } },
      { id: "d", status: "in_progress", invoices: { status: "Voided" } },
      { id: "e", status: "open", invoices: null },
    ];
    expect(tasksForClosedInvoices(tasks).map(t => t.id)).toEqual(["a", "d"]);
    expect(tasksForClosedInvoices(tasks, new Set(["d", "c"])).map(t => t.id)).toEqual(["d"]);
  });
});
