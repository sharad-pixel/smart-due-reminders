// Deterministic made-up records for the isolated test copy. Uses reserved
// example.test domains so no address can receive mail.
export interface SyntheticDebtor { ref: string; company_name: string; email: string }
export interface SyntheticInvoice { ref: string; debtor_ref: string; amount: number; currency: string; status: "Open" | "Paid" | "PartiallyPaid"; amount_outstanding: number; issue_date: string; due_date: string }

function rng(seed: number) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
}

export function buildSyntheticDataset(seed = 42, debtorCount = 10, invoicesPerDebtor = 3) {
  const r = rng(seed);
  const debtors: SyntheticDebtor[] = [];
  const invoices: SyntheticInvoice[] = [];
  for (let d = 1; d <= debtorCount; d++) {
    const ref = `SYN-D${String(d).padStart(3, "0")}`;
    debtors.push({ ref, company_name: `Synthetic Co ${d}`, email: `ap+${d}@example.test` });
    for (let i = 1; i <= invoicesPerDebtor; i++) {
      const amount = Math.round((100 + r() * 9900) * 100) / 100;
      const roll = r();
      const status = roll < 0.6 ? "Open" : roll < 0.8 ? "PartiallyPaid" : "Paid";
      const outstanding = status === "Open" ? amount : status === "Paid" ? 0 : Math.round(amount * 0.5 * 100) / 100;
      const day = 1 + Math.floor(r() * 27);
      invoices.push({ ref: `${ref}-I${i}`, debtor_ref: ref, amount, currency: d % 4 === 0 ? "JPY" : "USD", status, amount_outstanding: outstanding, issue_date: `2026-11-${String(day).padStart(2, "0")}`, due_date: `2026-12-${String(day).padStart(2, "0")}` });
    }
  }
  return { debtors, invoices };
}
