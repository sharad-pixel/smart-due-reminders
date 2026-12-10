export interface CreditLedgerRow {
  id: string;
  kind: string;
  service: string | null;
  delta: number | string;
  included_credits?: number | string | null;
  prepaid_credits?: number | string | null;
  overage_credits?: number | string | null;
  reference_id?: string | null;
  note?: string | null;
  created_at: string;
}

const n = (v: unknown) => (v === null || v === undefined || v === "" ? 0 : Number(v) || 0);

export function serviceLabel(service: string | null | undefined): string {
  switch (service) {
    case "smart_ingestion": return "Document scanning (OCR)";
    case "ai_report_refresh": return "AI report refresh";
    case "collection_intelligence": return "Collection intelligence report";
    case "customer_credit_assessment": return "Customer credit assessment";
    case "asc606": case null: case undefined: return "ASC 606";
    default: return service.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  }
}

/** How a single ledger row was paid. Overage on an `overage_accrue` row falls back to the spent delta. */
export function creditAllocation(row: CreditLedgerRow) {
  const plan = n(row.included_credits);
  const wallet = n(row.prepaid_credits);
  const overage = row.overage_credits !== null && row.overage_credits !== undefined
    ? n(row.overage_credits)
    : row.kind === "overage_accrue" ? -n(row.delta) : 0;
  return { plan, wallet, overage, total: plan + wallet + overage };
}

export function paidFromLabel(a: { plan: number; wallet: number; overage: number }): string {
  const parts: string[] = [];
  if (a.plan) parts.push("Plan");
  if (a.wallet) parts.push("Wallet");
  if (a.overage) parts.push("Overage");
  return parts.join(" + ") || "—";
}

export function explainCharge(row: CreditLedgerRow): string {
  if (row.kind === "adjustment") {
    const a = creditAllocation(row);
    return `Correction: ${a.plan ? `${a.plan} moved to plan credits` : ""}${a.overage ? `${a.plan ? ", " : ""}${Math.abs(a.overage)} overage ${a.overage < 0 ? "reversed" : "added"}` : ""}`.trim();
  }
  if (n(row.delta) > 0) return `${n(row.delta)} credits added to the prepaid wallet`;
  const a = creditAllocation(row);
  const pieces = [
    a.plan && `${a.plan} from plan credits`,
    a.wallet && `${a.wallet} from prepaid wallet`,
    a.overage && `${a.overage} billed as overage`,
  ].filter(Boolean);
  return `${a.total} credit${a.total === 1 ? "" : "s"} for ${serviceLabel(row.service).toLowerCase()}: ${pieces.join(", ") || "no credits used"}`;
}

/** Net term totals across charges and their corrections. Purchases are reported separately. */
export function summarizeCreditActivity(rows: CreditLedgerRow[], overageRate = 1) {
  let plan = 0, wallet = 0, overage = 0, purchased = 0;
  for (const row of rows) {
    if (n(row.delta) > 0 && row.kind !== "adjustment") { purchased += n(row.delta); continue; }
    const a = creditAllocation(row);
    plan += a.plan; wallet += a.wallet; overage += a.overage;
  }
  return { plan, wallet, overage, purchased, used: plan + wallet + overage, overageCost: Math.round(overage * overageRate * 100) / 100 };
}

export function creditActivityCsv(rows: CreditLedgerRow[]): string {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Date (UTC)", "Activity", "Type", "Plan", "Wallet", "Overage", "Paid from", "Corrects", "Note"];
  const lines = rows.map((r) => {
    const a = creditAllocation(r);
    return [r.created_at, serviceLabel(r.service), r.kind, a.plan, a.wallet, a.overage, paidFromLabel(a), r.reference_id ?? "", r.note ?? ""].map(esc).join(",");
  });
  return [header.map(esc).join(","), ...lines].join("\n");
}
