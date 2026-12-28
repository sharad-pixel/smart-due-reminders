// One idempotent completion flow for a Stripe invoice that already exists:
// a brand-new draft, a draft left behind by an interrupted push, or a draft
// recovered through its metadata. It reconciles the draft's products against
// Recouply, verifies the total, and only then (optionally) finalizes.
// No remote imports here so the flow can be tested with a synthetic Stripe client.

const ZERO_DECIMAL_CURRENCIES = new Set([
  "bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga", "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf",
]);

// Stripe caps a single invoice item at 99,999,999 minor units (~$999,999.99).
// Larger amounts are split so the Stripe total still matches Recouply exactly.
export const STRIPE_MAX_ITEM_MINOR = 99_999_999;

export function toNumber(value: unknown): number {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const parsed = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toMinorUnits(value: unknown, currency: string): number {
  const factor = ZERO_DECIMAL_CURRENCIES.has(currency.toLowerCase()) ? 1 : 100;
  return Math.round(toNumber(value) * factor);
}

export function lineItemCents(li: any, currency: string): number {
  const explicitTotal = toMinorUnits(li.line_total, currency);
  if (explicitTotal !== 0) return explicitTotal;
  const quantity = toNumber(li.quantity) || 1;
  return toMinorUnits(quantity * toNumber(li.unit_price), currency);
}

export function invoiceExpectedCents(inv: any, lineItems: any[] | null | undefined, currency: string): number {
  const direct = [inv.total_amount, inv.amount, inv.subtotal_amount, inv.amount_outstanding]
    .map((value) => toMinorUnits(value, currency))
    .find((amount) => amount > 0);
  if (direct) return direct;
  return (lineItems || []).reduce((sum, li) => sum + lineItemCents(li, currency), 0);
}

function toEpochSec(v: string | null | undefined): number | null {
  if (!v) return null;
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1000) : null;
}

function parseLineBillingPeriod(bp: string | null | undefined): { start: number; end: number } | undefined {
  if (!bp) return undefined;
  const m = bp.match(/(\d{4}-\d{2}-\d{2})\s*(?:→|-|to)\s*(\d{4}-\d{2}-\d{2})/i);
  if (!m) return undefined;
  const s = toEpochSec(m[1]);
  const e = toEpochSec(m[2]);
  if (!s || !e || e <= s) return undefined;
  return { start: s, end: e };
}

export type DesiredItem = {
  key: string;
  amount: number;
  description: string;
  metadata: Record<string, string>;
  period?: { start: number; end: number };
};

function chunked(
  key: string, amount: number, description: string,
  metadata: Record<string, string>, period?: { start: number; end: number },
): DesiredItem[] {
  if (amount === 0) return [];
  const sign = amount < 0 ? -1 : 1;
  let remaining = Math.abs(amount);
  const totalParts = Math.ceil(remaining / STRIPE_MAX_ITEM_MINOR);
  const out: DesiredItem[] = [];
  for (let part = 1; remaining > 0; part++) {
    const chunk = Math.min(remaining, STRIPE_MAX_ITEM_MINOR);
    const itemKey = `${key}:${part}`;
    out.push({
      key: itemKey,
      amount: chunk * sign,
      description: totalParts > 1 ? `${description} (part ${part}/${totalParts})` : description,
      metadata: { ...metadata, recouply_line_key: itemKey },
      ...(period ? { period } : {}),
    });
    remaining -= chunk;
  }
  return out;
}

/** The exact set of Stripe invoice items Recouply's invoice should have. Deterministic, so retries converge. */
export function buildDesiredItems(
  inv: any, lineItems: any[] | null | undefined, currency: string, expectedCents: number, invoiceId: string,
): DesiredItem[] {
  const base = { recouply_invoice_id: invoiceId };
  const invStart = toEpochSec(inv.billing_period_start);
  const invEnd = toEpochSec(inv.billing_period_end);
  const invoicePeriod = invStart && invEnd && invEnd > invStart ? { start: invStart, end: invEnd } : undefined;

  const items: DesiredItem[] = [];
  let attached = 0;
  (lineItems || []).forEach((li, index) => {
    const cents = lineItemCents(li, currency);
    if (!cents) return;
    items.push(...chunked(
      `line:${li.id ?? index}`, cents, li.description || inv.invoice_number || "Invoice line",
      base, parseLineBillingPeriod(li.billing_period) || invoicePeriod,
    ));
    attached += cents;
  });
  // No products, or they sum to zero: bill the invoice total as one line.
  if (attached === 0) {
    items.push(...chunked("total", expectedCents, inv.product_description || inv.invoice_number || "Invoice", base, invoicePeriod));
    attached = expectedCents;
  }
  // Tax, fees or other header adjustments not carried by the products.
  const delta = expectedCents - attached;
  if (delta !== 0) {
    items.push(...chunked(
      "adjustment", delta, delta > 0 ? "Invoice total adjustment" : "Invoice credit adjustment",
      { ...base, recouply_adjustment: "true" },
    ));
  }
  return items;
}

export type CompletionResult =
  | { ok: true; stripe_invoice_id: string; stripe_status: string; finalized: boolean; added: number; removed: number }
  | { ok: false; code: string; error: string; stripe_invoice_id: string; stripe_status?: string; deleted_draft?: boolean };

export type CompletionInput = {
  stripeInvoiceId: string;
  invoiceId: string;
  desired: DesiredItem[];
  expectedCents: number;
  currency: string;
  finalize: boolean;
  /** Customer credit was already checked by the caller (fresh push). */
  skipCreditCheck?: boolean;
  /** Local eligibility rule, evaluated only when the Stripe invoice is still an editable draft. */
  draftGate?: () => { code: string; error: string } | null;
};

function money(minor: number, currency: string): string {
  const zero = ZERO_DECIMAL_CURRENCIES.has(currency.toLowerCase());
  return `${currency.toUpperCase()} ${(zero ? minor : minor / 100).toFixed(zero ? 0 : 2)}`;
}

async function listInvoiceItems(stripe: any, invoice: string): Promise<any[]> {
  const all: any[] = [];
  let starting_after: string | undefined;
  for (;;) {
    const page = await stripe.invoiceItems.list({ invoice, limit: 100, ...(starting_after ? { starting_after } : {}) });
    all.push(...(page.data || []));
    if (!page.has_more || !page.data?.length) break;
    starting_after = page.data[page.data.length - 1].id;
  }
  return all;
}

/** Decide which desired items are missing and which existing items are stale. Pure. */
export function planReconciliation(desired: DesiredItem[], existing: any[], invoiceId: string) {
  const unused = [...existing];
  const take = (pred: (item: any) => boolean) => {
    const i = unused.findIndex(pred);
    return i === -1 ? null : unused.splice(i, 1)[0];
  };
  let missing = desired.filter((d) => !take((e) => e.metadata?.recouply_line_key === d.key && e.amount === d.amount));
  // Drafts pushed before items carried a key: match on amount and description.
  missing = missing.filter((d) => !take((e) => !e.metadata?.recouply_line_key && e.amount === d.amount && (e.description || "") === d.description));
  // Leftovers Recouply created (stale or duplicated) are removed; anything added by hand in Stripe is left alone.
  const stale = unused.filter((e) => e.metadata?.recouply_invoice_id === invoiceId);
  return { missing, stale };
}

export async function completeStripeInvoice(stripe: any, input: CompletionInput): Promise<CompletionResult> {
  const id = input.stripeInvoiceId;
  let current: any;
  try {
    current = await stripe.invoices.retrieve(id);
  } catch (e) {
    return {
      ok: false, code: "linked_stripe_invoice_unreadable", stripe_invoice_id: id,
      error: `Could not read the linked Stripe invoice, so nothing was changed: ${(e as Error).message}`,
    };
  }

  if (current.status !== "draft") {
    if (current.status === "void" || current.status === "deleted" || current.deleted) {
      return {
        ok: false, code: "linked_stripe_invoice_void", stripe_invoice_id: id, stripe_status: current.status,
        error: "The linked Stripe invoice was voided or deleted in Stripe, so it can't be pushed or finalized again.",
      };
    }
    if ((typeof current.total === "number" ? current.total : 0) <= 0) {
      return {
        ok: false, code: "linked_stripe_invoice_zero", stripe_invoice_id: id, stripe_status: current.status,
        error: "This invoice is already linked to a finalized Stripe invoice with $0.00 due. Stripe customer credits may have been applied; void that Stripe invoice or remove the credit before retrying.",
      };
    }
    // Already locked in Stripe: nothing to add, and Stripe itself confirms the state.
    return { ok: true, stripe_invoice_id: id, stripe_status: current.status, finalized: true, added: 0, removed: 0 };
  }

  const blocked = input.draftGate?.();
  if (blocked) return { ok: false, ...blocked, stripe_invoice_id: id, stripe_status: "draft" };

  const customerId = typeof current.customer === "string" ? current.customer : current.customer?.id;
  if (!input.skipCreditCheck && customerId) {
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer.deleted && typeof customer.balance === "number" && customer.balance < 0) {
      return {
        ok: false, code: "stripe_customer_credit_balance", stripe_invoice_id: id, stripe_status: "draft",
        error: "Stripe has a credit balance on this customer. Stripe automatically applies customer credits to invoices, which can make the invoice finalize at $0.00. Remove or reverse the Stripe customer credit before retrying.",
      };
    }
  }

  // Reconcile the draft's products with Recouply.
  const { missing, stale } = planReconciliation(input.desired, await listInvoiceItems(stripe, id), input.invoiceId);
  for (const item of stale) await stripe.invoiceItems.del(item.id);
  for (const item of missing) {
    await stripe.invoiceItems.create({
      customer: customerId,
      invoice: id,
      amount: item.amount,
      currency: input.currency,
      description: item.description,
      metadata: item.metadata,
      ...(item.period ? { period: item.period } : {}),
    });
  }

  const draft = await stripe.invoices.retrieve(id);
  const total = typeof draft.total === "number" ? draft.total : 0;
  const due = typeof draft.amount_due === "number" ? draft.amount_due : total;
  if (total <= 0 || due <= 0) {
    let deleted = true;
    try { await stripe.invoices.del(id); } catch { deleted = false; }
    return {
      ok: false, code: "stripe_calculated_zero", stripe_invoice_id: id, deleted_draft: deleted,
      error: "Stripe calculated this invoice at $0.00 before finalization, so Recouply stopped the push. Check the linked Stripe customer for credits/balance settings, then retry.",
    };
  }
  const subtotal = typeof draft.subtotal === "number" ? draft.subtotal : total;
  if (subtotal !== input.expectedCents) {
    return {
      ok: false, code: "stripe_draft_mismatch", stripe_invoice_id: id, stripe_status: "draft",
      error: `The Stripe draft adds up to ${money(subtotal, input.currency)} but this invoice is ${money(input.expectedCents, input.currency)}, so it was not locked. Remove any lines added directly in Stripe, then retry.`,
    };
  }

  if (!input.finalize) {
    return { ok: true, stripe_invoice_id: id, stripe_status: "draft", finalized: false, added: missing.length, removed: stale.length };
  }

  const finalized = await stripe.invoices.finalizeInvoice(id);
  if (!finalized || finalized.status === "draft" || !finalized.status) {
    return {
      ok: false, code: "stripe_not_finalized", stripe_invoice_id: id, stripe_status: "draft",
      error: "Stripe did not confirm the invoice as finalized; it is still a draft. Please retry.",
    };
  }
  if ((finalized.total ?? 0) <= 0 || (finalized.amount_due ?? finalized.total ?? 0) <= 0) {
    return {
      ok: false, code: "stripe_finalized_zero", stripe_invoice_id: id, stripe_status: finalized.status,
      error: "Stripe finalized this invoice at $0.00. The linked Stripe customer likely has credits that Stripe auto-applied.",
    };
  }
  return { ok: true, stripe_invoice_id: id, stripe_status: finalized.status, finalized: true, added: missing.length, removed: stale.length };
}
