export function chunkArray<T>(items: T[], size: number): T[][] {
  if (size <= 0 || items.length === 0) return items.length > 0 ? [items] : [];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export interface StripeComparableInvoice {
  status?: string | null;
  amount?: number | null;
  amount_outstanding?: number | null;
  due_date?: string | null;
  subtotal?: number | null;
  debtor_id?: string | null;
  stripe_invoice_id?: string | null;
  stripe_customer_id?: string | null;
  stripe_hosted_url?: string | null;
  billing_period_start?: string | null;
  billing_period_end?: string | null;
  billing_frequency?: string | null;
  has_local_overrides?: boolean | null;
}

function numEq(a: number | null | undefined, b: number | null | undefined): boolean {
  const na = a == null ? null : Number(a);
  const nb = b == null ? null : Number(b);
  if (na === null && nb === null) return true;
  if (na === null || nb === null) return false;
  return Math.abs(na - nb) < 0.005;
}

function strEq(a: string | null | undefined, b: string | null | undefined): boolean {
  return (a ?? null) === (b ?? null);
}

export function hasStripeInvoiceChanged(
  existing: StripeComparableInvoice,
  next: StripeComparableInvoice
): boolean {
  if (existing.has_local_overrides) return true;
  if (!strEq(existing.status, next.status)) return true;
  if (!numEq(existing.amount, next.amount)) return true;
  if (!numEq(existing.amount_outstanding, next.amount_outstanding)) return true;
  if (!strEq(existing.due_date, next.due_date)) return true;
  if (next.subtotal !== undefined && !numEq(existing.subtotal, next.subtotal)) return true;
  if (!strEq(existing.debtor_id, next.debtor_id)) return true;
  if (!strEq(existing.stripe_invoice_id, next.stripe_invoice_id)) return true;
  if (!strEq(existing.stripe_customer_id, next.stripe_customer_id)) return true;
  if (!strEq(existing.stripe_hosted_url, next.stripe_hosted_url)) return true;
  if (!strEq(existing.billing_period_start, next.billing_period_start)) return true;
  if (!strEq(existing.billing_period_end, next.billing_period_end)) return true;
  if (!strEq(existing.billing_frequency, next.billing_frequency)) return true;
  return false;
}

export interface ComparableLineItem {
  description?: string | null;
  quantity?: number | null;
  unit_price?: number | null;
  line_total?: number | null;
  sort_order?: number | null;
  billing_period?: string | null;
  pricing_model?: string | null;
  stripe_price_id?: string | null;
  stripe_product_id?: string | null;
}

export function lineItemSignature(items: ComparableLineItem[]): string {
  const sorted = [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return JSON.stringify(
    sorted.map((it) => [
      it.description ?? "",
      Number(it.quantity ?? 1),
      Math.round(Number(it.unit_price ?? 0) * 100),
      Math.round(Number(it.line_total ?? 0) * 100),
      it.sort_order ?? 0,
      it.billing_period ?? null,
      it.pricing_model ?? null,
      it.stripe_price_id ?? null,
      it.stripe_product_id ?? null,
    ])
  );
}

export function areLineItemsEqual(
  existing: ComparableLineItem[] | undefined,
  incoming: ComparableLineItem[]
): boolean {
  if (!existing) return incoming.length === 0;
  if (existing.length !== incoming.length) return false;
  return lineItemSignature(existing) === lineItemSignature(incoming);
}

export function hasGoogleSheetPushChanges(result: unknown): boolean {
  if (!result || typeof result !== "object") return false;
  const obj = result as Record<string, unknown>;
  if (
    typeof obj.updated === "number" ||
    typeof obj.added === "number" ||
    typeof obj.removed === "number"
  ) {
    return (
      Number(obj.updated ?? 0) > 0 ||
      Number(obj.added ?? 0) > 0 ||
      Number(obj.removed ?? 0) > 0
    );
  }
  return Object.values(obj).some((val) =>
    val !== null && typeof val === "object" ? hasGoogleSheetPushChanges(val) : false
  );
}