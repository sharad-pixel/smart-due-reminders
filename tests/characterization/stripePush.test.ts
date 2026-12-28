import { expect, test } from "bun:test";
import { buildDesiredItems, completeStripeInvoice, planReconciliation } from "../../supabase/functions/push-invoice-to-stripe/completion";

const INVOICE = "synthetic-recouply-invoice";
const lines = [
  { id: "a", description: "Platform", line_total: 100 },
  { id: "b", description: "Support", line_total: 50 },
];
// 150.00 of products + 15.20 of tax/fees held on the invoice header.
const desired = () => buildDesiredItems({ invoice_number: "INV-1" }, lines, "usd", 16520, INVOICE);

/** In-memory Stripe: enough of invoices, invoice items and customers to exercise the flow. */
function fakeStripe(opts: { status?: string; items?: any[]; balance?: number; finalizeStays?: boolean; failCreateAt?: number } = {}) {
  const state = { status: opts.status ?? "draft", items: [...(opts.items ?? [])], calls: [] as string[], creates: 0 };
  const total = () => state.items.reduce((s, i) => s + i.amount, 0);
  const invoice = () => ({ id: "in_1", status: state.status, customer: "cus_1", total: total(), subtotal: total(), amount_due: total() });
  const stripe = {
    invoices: {
      retrieve: async () => { state.calls.push("retrieve"); return invoice(); },
      finalizeInvoice: async () => { state.calls.push("finalize"); if (!opts.finalizeStays) state.status = "open"; return invoice(); },
      del: async () => { state.calls.push("delete-invoice"); },
    },
    invoiceItems: {
      list: async () => ({ data: state.items, has_more: false }),
      create: async (p: any) => {
        state.creates += 1;
        if (opts.failCreateAt === state.creates) throw new Error("synthetic timeout");
        state.items.push({ id: `ii_${state.items.length + 1}_${state.creates}`, amount: p.amount, description: p.description, metadata: p.metadata });
      },
      del: async (id: string) => { state.items = state.items.filter((i) => i.id !== id); },
    },
    customers: { retrieve: async () => ({ id: "cus_1", balance: opts.balance ?? 0 }) },
  };
  return { stripe, state };
}
const run = (stripe: any, finalize: boolean, extra: Record<string, unknown> = {}) =>
  completeStripeInvoice(stripe, { stripeInvoiceId: "in_1", invoiceId: INVOICE, desired: desired(), expectedCents: 16520, currency: "usd", finalize, ...extra });

test("H2 Finalize & Lock on an existing empty draft adds the products, then finalizes, and reports what Stripe confirmed", async () => {
  const { stripe, state } = fakeStripe();
  const result = await run(stripe, true);
  expect(result).toMatchObject({ ok: true, finalized: true, stripe_status: "open", added: 3 });
  expect(state.items.map((i) => i.amount).sort((a, b) => a - b)).toEqual([1520, 5000, 10000]);
  expect(state.calls.at(-1)).toBe("finalize");
});

test("H2 retry after an interrupted push adds only the missing products and never duplicates", async () => {
  const { stripe, state } = fakeStripe({ failCreateAt: 2 });
  await expect(run(stripe, false)).rejects.toThrow("synthetic timeout");
  expect(state.items).toHaveLength(1);
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await run(stripe, false);
    expect(result).toMatchObject({ ok: true, finalized: false, stripe_status: "draft" });
  }
  expect(state.items).toHaveLength(3);
  expect(state.items.reduce((s, i) => s + i.amount, 0)).toBe(16520);
  expect(state.calls).not.toContain("finalize");
});

test("H2 drafts pushed before items were keyed are recognised, and stale Recouply lines are replaced", async () => {
  const legacy = (id: string, amount: number, description: string) => ({ id, amount, description, metadata: { recouply_invoice_id: INVOICE } });
  const { stripe, state } = fakeStripe({ items: [legacy("ii_a", 10000, "Platform"), legacy("ii_old", 7000, "Support")] });
  const result = await run(stripe, true);
  expect(result).toMatchObject({ ok: true, finalized: true, added: 2, removed: 1 });
  expect(state.items.map((i) => i.id)).not.toContain("ii_old");
  expect(state.items.reduce((s, i) => s + i.amount, 0)).toBe(16520);
});

test("H2 a line added by hand in Stripe is left alone and blocks locking instead of finalizing a wrong total", async () => {
  const { stripe, state } = fakeStripe({ items: [{ id: "ii_manual", amount: 999, description: "Added in Stripe", metadata: {} }] });
  const result = await run(stripe, true);
  expect(result).toMatchObject({ ok: false, code: "stripe_draft_mismatch", stripe_status: "draft" });
  expect(state.items.map((i) => i.id)).toContain("ii_manual");
  expect(state.calls).not.toContain("finalize");
});

test("H2 success is refused when Stripe leaves the invoice a draft, or cannot be read", async () => {
  const { stripe } = fakeStripe({ finalizeStays: true });
  expect(await run(stripe, true)).toMatchObject({ ok: false, code: "stripe_not_finalized" });
  const unreadable = { invoices: { retrieve: async () => { throw new Error("synthetic timeout"); } } };
  expect(await run(unreadable, true)).toMatchObject({ ok: false, code: "linked_stripe_invoice_unreadable" });
});

test("H2 an invoice Stripe already finalized is reported as finalized without touching it", async () => {
  const { stripe, state } = fakeStripe({ status: "open", items: [{ id: "ii_1", amount: 16520, description: "x", metadata: {} }] });
  expect(await run(stripe, true)).toMatchObject({ ok: true, finalized: true, stripe_status: "open", added: 0 });
  expect(state.calls).toEqual(["retrieve"]);
});

test("H2 an existing draft is not completed for a customer credit balance or an invoice that is no longer posted", async () => {
  const credit = fakeStripe({ balance: -500 });
  expect(await run(credit.stripe, true)).toMatchObject({ ok: false, code: "stripe_customer_credit_balance" });
  const closed = fakeStripe();
  const result = await run(closed.stripe, true, { draftGate: () => ({ code: "invoice_not_posted", error: "closed" }) });
  expect(result).toMatchObject({ ok: false, code: "invoice_not_posted" });
  expect([...credit.state.items, ...closed.state.items]).toHaveLength(0);
});

test("H2 amounts above Stripe's per-line cap are split and each part reconciles independently", () => {
  const big = buildDesiredItems({}, [{ id: "a", description: "Licence", line_total: 1_500_000 }], "usd", 150_000_000, INVOICE);
  expect(big.map((i) => i.amount)).toEqual([99_999_999, 50_000_001]);
  const existing = [{ id: "ii_1", amount: 99_999_999, description: big[0].description, metadata: big[0].metadata }];
  expect(planReconciliation(big, existing, INVOICE).missing.map((i) => i.key)).toEqual(["line:a:2"]);
});
