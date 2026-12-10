import { expect, test } from "bun:test";
import { branchBody, compileBranch } from "../support/sourceBranch";
test("H2 current linked-draft branch returns already without populating or finalizing on retry", async () => {
  const run = compileBranch(branchBody("supabase/functions/push-invoice-to-stripe/index.ts", "inv.stripe_invoice_id"), ["inv", "stripe", "supa", "Response", "corsHeaders"]);
  const calls: string[] = [];
  const stripe = { invoices: {
    retrieve: async () => { calls.push("retrieve"); return { id: "synthetic-draft", status: "draft", total: 0 }; },
    finalizeInvoice: async () => { calls.push("finalize"); return {}; },
  } };
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await run({ stripe_invoice_id: "synthetic-draft" }, stripe, {}, Response, {});
    expect(await response.json()).toEqual({ ok: true, already: "synthetic-draft" });
  }
  expect(calls).toEqual(["retrieve", "retrieve"]);
});
test("H2 current linked-invoice retrieve failure is also treated as already complete", async () => {
  const run = compileBranch(branchBody("supabase/functions/push-invoice-to-stripe/index.ts", "inv.stripe_invoice_id"), ["inv", "stripe", "supa", "Response", "corsHeaders"]);
  const response = await run({ stripe_invoice_id: "synthetic-draft" }, { invoices: { retrieve: async () => { throw new Error("synthetic timeout"); } } }, {}, Response, {});
  expect(await response.json()).toEqual({ ok: true, already: "synthetic-draft" });
});
