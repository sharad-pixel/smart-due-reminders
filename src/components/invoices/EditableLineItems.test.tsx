import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EditableLineItems, lineTotal, type EditableLine } from "./EditableLineItems";
import { invoiceEditTotals } from "@/lib/invoiceEditTotals";

function EditingFixture() {
  const [lines, setLines] = useState<EditableLine[]>([
    { key: "a", description: "Service", quantity: "1", unit_price: "100" },
    { key: "b", description: "Support", quantity: "1", unit_price: "50" },
  ]);
  const totals = invoiceEditTotals({ productTotals: lines.map(lineTotal), subtotal: 999, tax: 15, feePercent: 2.9, originalTotal: 120, outstanding: 80, status: "PartiallyPaid" });
  return <><EditableLineItems lines={lines} onChange={setLines} currency="USD" /><output aria-label="Calculated amounts">{JSON.stringify(totals)}</output></>;
}

const amounts = () => JSON.parse(screen.getByLabelText("Calculated amounts").textContent ?? "{}");

describe("invoice product editing calculations", () => {
  it("editing quantity ties the total to products while preserving tax and applied payment", () => {
    render(<EditingFixture />);
    fireEvent.change(screen.getAllByLabelText("Quantity")[0], { target: { value: "2" } });
    expect(amounts()).toMatchObject({ subtotal: 250, fee: 7.25, tax: 15, total: 272.25, outstanding: 232.25 });
  });
  it("adding and removing a product changes both invoice total and balance", () => {
    render(<EditingFixture />);
    fireEvent.click(screen.getByRole("button", { name: "Add product" }));
    fireEvent.change(screen.getAllByLabelText("Product description")[2], { target: { value: "Extra" } });
    fireEvent.change(screen.getAllByLabelText("Unit price")[2], { target: { value: "25" } });
    expect(amounts()).toMatchObject({ subtotal: 175, total: 195.08, outstanding: 155.08 });
    fireEvent.click(screen.getAllByRole("button", { name: "Remove product" })[2]);
    expect(amounts()).toMatchObject({ subtotal: 150, total: 169.35, outstanding: 129.35 });
  });
});