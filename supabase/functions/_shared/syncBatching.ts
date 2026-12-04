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
  // Compare every incoming source field; timestamps do not justify a rewrite.
  const ignored = new Set(['last_synced_at', 'sync_log_id', 'updated_at']);
  const numeric = new Set(['amount', 'amount_outstanding', 'subtotal', 'amount_original', 'original_amount']);
  const oldFields = existing as Record<string, unknown>;
  const nextFields = next as Record<string, unknown>;
  for (const [key, value] of Object.entries(nextFields)) {
    if (ignored.has(key)) continue;
    if (numeric.has(key)) {
      if (!numEq(oldFields[key] as number | null | undefined, value as number | null | undefined)) return true;
    } else if (JSON.stringify(oldFields[key] ?? null) !== JSON.stringify(value ?? null)) {
      return true;
    }
  }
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