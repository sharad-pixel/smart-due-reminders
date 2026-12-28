import { getCaller, loadOwnedRow } from "../_shared/accessGuard.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2";
import { resolveStripeContext } from "../_shared/stripeAuth.ts";
import { buildDesiredItems, completeStripeInvoice, invoiceExpectedCents, type CompletionResult } from "./completion.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};


serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  // Set once the invoice is known to hold a Stripe draft, so an interrupted
  // run keeps the draft retryable instead of hiding it behind an error state.
  let draftLinked = false;
  try {
    const { supa, stripeKey, accountId } = await resolveStripeContext(req.headers.get("Authorization"));
    const { invoice_id, finalize, action } = await req.json();
    if (!invoice_id) throw new Error("invoice_id required");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const { data: inv } = await supa.from("invoices").select("*").eq("id", invoice_id).maybeSingle();
    if (!inv) throw new Error("Invoice not found");
    if (inv.user_id !== accountId) throw new Error("Invoice not found");

    // Void action — called when the invoice is Canceled/Voided in Recouply so
    // Stripe reflects the same terminal state. Draft invoices in Stripe must be
    // deleted; finalized invoices are voided. Either way we clear the local
    // push status so the invoice is no longer treated as "in Stripe".
    if (action === "void") {
      if (!inv.stripe_invoice_id) {
        return new Response(JSON.stringify({ ok: true, skipped: "no_linked_stripe_invoice" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      try {
        const existing = await stripe.invoices.retrieve(inv.stripe_invoice_id);
        if (existing.status === "draft") {
          await stripe.invoices.del(inv.stripe_invoice_id);
        } else if (existing.status !== "void" && existing.status !== "paid") {
          await stripe.invoices.voidInvoice(inv.stripe_invoice_id);
        }
      } catch (voidErr) {
        return new Response(JSON.stringify({
          error: `Could not void Stripe invoice: ${(voidErr as Error).message}`,
          code: "stripe_void_failed",
          stripe_invoice_id: inv.stripe_invoice_id,
        }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      await supa.from("invoices").update({
        stripe_push_status: "voided",
        stripe_push_error: null,
      } as any).eq("id", invoice_id);
      return new Response(JSON.stringify({ ok: true, voided: inv.stripe_invoice_id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const currency = (inv.currency || "usd").toLowerCase();
    const { data: lineItems } = await supa.from("invoice_line_items").select("*").eq("invoice_id", invoice_id).order("sort_order");
    const expectedCents = invoiceExpectedCents(inv, lineItems, currency);
    if (expectedCents <= 0) {
      return new Response(JSON.stringify({
        error: "Invoice total is zero in Recouply, so it was not pushed to Stripe.",
        code: "invoice_total_zero",
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const json = (payload: unknown) => new Response(JSON.stringify(payload), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const desired = buildDesiredItems(inv, lineItems, currency, expectedCents, invoice_id);

    // Only posted (open / active) invoices are eligible to push to Stripe.
    // Drafts, disputed, and terminal statuses are blocked to prevent syncing
    // provisional or already-closed records into the billing system.
    const eligibility = (): { code: string; error: string } | null => {
      if (String(inv.posting_state || "").toLowerCase() === "draft") {
        return { code: "invoice_is_draft", error: "This invoice is a Draft. Post it before pushing to Stripe." };
      }
      if (!new Set(["Open", "InPaymentPlan", "PartiallyPaid"]).has(String(inv.status || ""))) {
        return { code: "invoice_not_posted", error: `Only posted invoices can be pushed to Stripe. This invoice is "${inv.status}".` };
      }
      return null;
    };

    // Record what Stripe actually confirmed, then answer the caller with it.
    const settle = async (result: CompletionResult, extra: Record<string, unknown> = {}) => {
      if (result.ok) {
        await supa.from("invoices").update({
          stripe_push_status: result.stripe_status === "draft" ? "draft" : "finalized",
          stripe_push_error: null,
        } as any).eq("id", invoice_id);
        return json({ ...result, ...extra });
      }
      const patch: Record<string, unknown> = { stripe_push_error: result.error };
      if (result.deleted_draft) {
        Object.assign(patch, { stripe_invoice_id: null, pushed_to_stripe_at: null, stripe_push_status: "error" });
      } else if (result.code === "linked_stripe_invoice_zero" || result.code === "stripe_finalized_zero") {
        patch.stripe_push_status = "error";
      } else if (result.stripe_status === "draft") {
        patch.stripe_push_status = "draft"; // still a draft in Stripe: keep it retryable
      }
      await supa.from("invoices").update(patch as any).eq("id", invoice_id);
      return json({ error: result.error, code: result.code, stripe_invoice_id: result.stripe_invoice_id });
    };

    // An invoice that already has a Stripe invoice — linked here, or found in
    // Stripe by its Recouply tag after a push that failed to save the link —
    // goes through the same completion flow as a new one: check the draft,
    // add any missing products, then lock it if asked. Never a blind "already".
    let linkedId: string | null = inv.stripe_invoice_id || null;
    let recovered = false;
    if (!linkedId) {
      try {
        const existing = await stripe.invoices.search({
          query: `metadata['recouply_invoice_id']:'${invoice_id}'`,
          limit: 1,
        });
        if (existing.data.length > 0) {
          linkedId = existing.data[0].id;
          recovered = true;
          draftLinked = existing.data[0].status === "draft";
          await supa.from("invoices").update({
            stripe_invoice_id: linkedId,
            pushed_to_stripe_at: new Date().toISOString(),
            stripe_push_status: existing.data[0].status === "draft" ? "draft" : "finalized",
            stripe_push_error: null,
          } as any).eq("id", invoice_id);
        }
      } catch (_searchErr) { /* search unavailable — proceed to create */ }
    }
    if (linkedId) {
      draftLinked = draftLinked || inv.stripe_push_status === "draft";
      const result = await completeStripeInvoice(stripe, {
        stripeInvoiceId: linkedId, invoiceId: invoice_id, desired, expectedCents, currency,
        finalize: !!finalize, draftGate: eligibility,
      });
      return settle(result, { already: linkedId, ...(recovered ? { recovered: true } : {}) });
    }

    const blocked = eligibility();
    if (blocked) return json({ ...blocked, status: inv.status });

    if (!inv.debtor_id) {
      return new Response(JSON.stringify({
        error: "This invoice isn't linked to a Recouply account.",
        code: "invoice_not_linked_to_debtor",
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: debtor } = await supa
      .from("debtors")
      .select("id, company_name, name, email, stripe_customer_id")
      .eq("id", inv.debtor_id)
      .maybeSingle();

    // Hard requirement: the Recouply account must be explicitly linked to a Stripe
    // customer via the account page. We no longer fall back to email lookup or
    // auto-create, because both create silent wrong-customer / duplicate risks.
    if (!debtor?.stripe_customer_id) {
      const label = (debtor as any)?.company_name || (debtor as any)?.name || "this account";
      return new Response(JSON.stringify({
        error: `Account "${label}" is not linked to a Stripe customer. Open the account and link it before pushing invoices.`,
        code: "debtor_not_linked_to_stripe",
        debtor_id: inv.debtor_id,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const customerId: string = debtor.stripe_customer_id;
    const stripeCustomer = await stripe.customers.retrieve(customerId);
    if (!stripeCustomer.deleted && typeof stripeCustomer.balance === "number" && stripeCustomer.balance < 0) {
      return new Response(JSON.stringify({
        error: "Stripe has a credit balance on this customer. Stripe automatically applies customer credits to invoices, which can make the invoice push in at $0.00. Remove or reverse the Stripe customer credit before pushing.",
        code: "stripe_customer_credit_balance",
        stripe_customer_id: customerId,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    // Stripe requires due_date to be in the future. If the invoice is already
    // past due, bump the Stripe due_date to tomorrow so the push succeeds; the
    // real original due date is preserved in metadata for reference.
    const nowSec = Math.floor(Date.now() / 1000);
    const tomorrowSec = nowSec + 24 * 60 * 60;
    const rawDueSec = inv.due_date ? Math.floor(new Date(inv.due_date).getTime() / 1000) : undefined;
    const dueDate = rawDueSec ? (rawDueSec > nowSec ? rawDueSec : tomorrowSec) : tomorrowSec;

    // Create the Stripe invoice FIRST (empty), then attach line items to it
    // directly. This guarantees attachment regardless of Stripe's default
    // `pending_invoice_items_behavior`, which has changed across API versions
    // and previously caused $0 invoices when items ended up orphaned on the
    // customer instead of the invoice.
    const stripeInvoice = await stripe.invoices.create({
      customer: customerId,
      currency,
      collection_method: "send_invoice",
      due_date: dueDate,
      pending_invoice_items_behavior: "exclude",
      description: inv.product_description || `Recouply invoice ${inv.invoice_number}`,
      footer: inv.invoice_number ? `Recouply reference: ${inv.invoice_number}` : undefined,
      metadata: {
        recouply_invoice_id: invoice_id,
        recouply_invoice_number: inv.invoice_number ?? "",
        recouply_original_due_date: inv.due_date || "",
        recouply_due_date_adjusted: rawDueSec && rawDueSec <= nowSec ? "true" : "false",
        recouply_billing_frequency: inv.billing_frequency || "",
        recouply_billing_period_start: inv.billing_period_start || "",
        recouply_billing_period_end: inv.billing_period_end || "",
      },
      auto_advance: false,
    });

    // Persist the link IMMEDIATELY so a failure below can't orphan a Stripe
    // invoice with no reference in Recouply (prevents duplicates on retry).
    await supa.from("invoices").update({
      stripe_invoice_id: stripeInvoice.id,
      pushed_to_stripe_at: new Date().toISOString(),
      stripe_push_status: "draft",
      stripe_push_error: null,
    } as any).eq("id", invoice_id);
    draftLinked = true;

    return settle(await completeStripeInvoice(stripe, {
      stripeInvoiceId: stripeInvoice.id, invoiceId: invoice_id, desired, expectedCents, currency,
      finalize: !!finalize, skipCreditCheck: true,
    }));
  } catch (e) {
    const msg = (e as Error).message;
    try {
      const supa2 = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      const body = await req.clone().json().catch(() => ({}));
      const errCaller = await getCaller(req, supa2);
      const ownedInvoice = errCaller && typeof body?.invoice_id === "string"
        ? await loadOwnedRow(supa2, errCaller, "invoices", body.invoice_id, { select: "id,user_id", write: true })
        : null;
      if (ownedInvoice) {
        await supa2.from("invoices").update(
          (draftLinked ? { stripe_push_status: "draft", stripe_push_error: msg } : { stripe_push_status: "error", stripe_push_error: msg }) as any,
        ).eq("id", body.invoice_id);
      }
    } catch { /* noop */ }
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
