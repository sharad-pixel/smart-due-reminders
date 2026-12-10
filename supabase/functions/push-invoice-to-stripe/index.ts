import { getCaller, loadOwnedRow } from "../_shared/accessGuard.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { resolveStripeContext } from "../_shared/stripeAuth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ZERO_DECIMAL_CURRENCIES = new Set([
  "bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga", "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf",
]);

function toNumber(value: unknown): number {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const cleaned = String(value).replace(/,/g, "").trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toMinorUnits(value: unknown, currency: string): number {
  const factor = ZERO_DECIMAL_CURRENCIES.has(currency.toLowerCase()) ? 1 : 100;
  return Math.round(toNumber(value) * factor);
}

function invoiceExpectedCents(inv: any, lineItems: any[] | null | undefined, currency: string): number {
  const direct = [inv.total_amount, inv.amount, inv.subtotal_amount, inv.amount_outstanding]
    .map((value) => toMinorUnits(value, currency))
    .find((amount) => amount > 0);
  if (direct) return direct;

  return (lineItems || []).reduce((sum, li) => sum + lineItemCents(li, currency), 0);
}

function lineItemCents(li: any, currency: string): number {
  const explicitTotal = toMinorUnits(li.line_total, currency);
  if (explicitTotal !== 0) return explicitTotal;

  const quantity = toNumber(li.quantity) || 1;
  const unitPrice = toNumber(li.unit_price);
  return toMinorUnits(quantity * unitPrice, currency);
}

async function deleteDraftInvoice(stripe: Stripe, invoiceId: string) {
  try {
    await stripe.invoices.del(invoiceId);
  } catch (_deleteErr) {
    // If Stripe no longer allows deletion, leave the linked ID for traceability.
  }
}

// Stripe caps a single invoice item at 99,999,999 minor units (~$999,999.99).
// For larger amounts we split into multiple items so the pushed invoice total
// still matches Recouply exactly.
const STRIPE_MAX_ITEM_MINOR = 99_999_999;

async function createInvoiceItemChunks(
  stripe: Stripe,
  params: { customer: string; invoice: string; amount: number; currency: string; description: string; metadata: Record<string, string>; period?: { start: number; end: number } },
) {
  const { amount } = params;
  if (amount === 0) return;
  const sign = amount < 0 ? -1 : 1;
  let remaining = Math.abs(amount);
  let part = 0;
  const totalParts = Math.ceil(remaining / STRIPE_MAX_ITEM_MINOR);
  while (remaining > 0) {
    const chunk = Math.min(remaining, STRIPE_MAX_ITEM_MINOR) * sign;
    part += 1;
    const payload: Record<string, unknown> = {
      customer: params.customer,
      invoice: params.invoice,
      amount: chunk,
      currency: params.currency,
      description: totalParts > 1 ? `${params.description} (part ${part}/${totalParts})` : params.description,
      metadata: params.metadata,
    };
    if (params.period) payload.period = params.period;
    await stripe.invoiceItems.create(payload as any);
    remaining -= Math.abs(chunk);
  }
}

function toEpochSec(v: string | null | undefined): number | null {
  if (!v) return null;
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? Math.floor(t / 1000) : null;
}

function parseLineBillingPeriod(bp: string | null | undefined): { start: number; end: number } | undefined {
  if (!bp) return undefined;
  // Support "YYYY-MM-DD → YYYY-MM-DD" or "YYYY-MM-DD - YYYY-MM-DD"
  const m = bp.match(/(\d{4}-\d{2}-\d{2})\s*(?:→|-|to)\s*(\d{4}-\d{2}-\d{2})/i);
  if (!m) return undefined;
  const s = toEpochSec(m[1]);
  const e = toEpochSec(m[2]);
  if (!s || !e || e <= s) return undefined;
  return { start: s, end: e };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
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

    if (inv.stripe_invoice_id) {
      try {
        const existingInvoice = await stripe.invoices.retrieve(inv.stripe_invoice_id, { expand: ["lines"] });
        if (existingInvoice.status !== "draft") {
          const existingTotal = typeof existingInvoice.total === "number" ? existingInvoice.total : 0;
          if (existingTotal <= 0) {
            await supa.from("invoices").update({
              stripe_push_status: "error",
              stripe_push_error: "Linked Stripe invoice is finalized at $0.00; clear/reverse the Stripe credit balance or void that invoice before retrying.",
            } as any).eq("id", invoice_id);
            return new Response(JSON.stringify({
              error: "This invoice is already linked to a finalized Stripe invoice with $0.00 due. Stripe customer credits may have been applied; void that Stripe invoice or remove the credit before retrying.",
              code: "linked_stripe_invoice_zero",
              stripe_invoice_id: inv.stripe_invoice_id,
            }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
          }
        }
      } catch (_retrieveErr) { /* Keep legacy behavior if the linked invoice cannot be read. */ }

      return new Response(JSON.stringify({ ok: true, already: inv.stripe_invoice_id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Dedup guard: check Stripe for any invoice already tagged with this recouply_invoice_id
    // (covers cases where a prior push created the Stripe invoice but failed to persist the link).
    try {
      const existing = await stripe.invoices.search({
        query: `metadata['recouply_invoice_id']:'${invoice_id}'`,
        limit: 1,
      });
      if (existing.data.length > 0) {
        const found = existing.data[0];
        await supa.from("invoices").update({
          stripe_invoice_id: found.id,
          pushed_to_stripe_at: new Date().toISOString(),
          stripe_push_status: found.status === "draft" ? "draft" : "finalized",
          stripe_push_error: null,
        } as any).eq("id", invoice_id);
        return new Response(JSON.stringify({ ok: true, already: found.id, recovered: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } catch (_searchErr) { /* search unavailable — proceed to create */ }


    // Only posted (open / active) invoices are eligible to push to Stripe.
    // Drafts, disputed, and terminal statuses are blocked to prevent syncing
    // provisional or already-closed records into the billing system.
    if (String(inv.posting_state || "").toLowerCase() === "draft") {
      return new Response(JSON.stringify({
        error: "This invoice is a Draft. Post it before pushing to Stripe.",
        code: "invoice_is_draft",
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const POSTED_STATUSES = new Set(["Open", "InPaymentPlan", "PartiallyPaid"]);
    if (!POSTED_STATUSES.has(String(inv.status || ""))) {
      return new Response(JSON.stringify({
        error: `Only posted invoices can be pushed to Stripe. This invoice is "${inv.status}".`,
        code: "invoice_not_posted",
        status: inv.status,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }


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

    // Invoice-level coverage period (fallback for every line if the line
    // itself doesn't carry one). Stripe renders this as "Service period" on
    // the finalized invoice — this is what surfaces the term recurring
    // items cover.
    const invPeriodStart = toEpochSec(inv.billing_period_start);
    const invPeriodEnd = toEpochSec(inv.billing_period_end);
    const invoicePeriod =
      invPeriodStart && invPeriodEnd && invPeriodEnd > invPeriodStart
        ? { start: invPeriodStart, end: invPeriodEnd }
        : undefined;

    // Attach line items directly to this invoice
    let attachedTotalCents = 0;
    if (lineItems && lineItems.length > 0) {
      for (const li of lineItems) {
        const cents = lineItemCents(li, currency);
        if (!cents) continue;
        const linePeriod = parseLineBillingPeriod(li.billing_period) || invoicePeriod;
        await createInvoiceItemChunks(stripe, {
          customer: customerId,
          invoice: stripeInvoice.id,
          amount: cents,
          currency,
          description: li.description || inv.invoice_number || "Invoice line",
          metadata: { recouply_invoice_id: invoice_id },
          period: linePeriod,
        });
        attachedTotalCents += cents;
      }
    }

    // Fallback: no line items OR line items summed to 0 — attach the invoice total
    if (attachedTotalCents === 0) {
      await createInvoiceItemChunks(stripe, {
        customer: customerId,
        invoice: stripeInvoice.id,
        amount: expectedCents,
        currency,
        description: inv.product_description || inv.invoice_number || "Invoice",
        metadata: { recouply_invoice_id: invoice_id },
        period: invoicePeriod,
      });
      attachedTotalCents = expectedCents;
    }

    // If line items represent the subtotal but Recouply has a processing fee,
    // tax, or other total adjustment, add one balancing line so Stripe total
    // exactly matches the trusted invoice total in the database.
    const deltaCents = expectedCents - attachedTotalCents;
    if (deltaCents !== 0) {
      await createInvoiceItemChunks(stripe, {
        customer: customerId,
        invoice: stripeInvoice.id,
        amount: deltaCents,
        currency,
        description: deltaCents > 0 ? "Invoice total adjustment" : "Invoice credit adjustment",
        metadata: { recouply_invoice_id: invoice_id, recouply_adjustment: "true" },
      });
      attachedTotalCents += deltaCents;
    }

    const draftCheck = await stripe.invoices.retrieve(stripeInvoice.id, { expand: ["lines"] });
    const draftTotal = typeof draftCheck.total === "number" ? draftCheck.total : 0;
    const draftDue = typeof draftCheck.amount_due === "number" ? draftCheck.amount_due : draftTotal;
    if (draftTotal <= 0 || draftDue <= 0) {
      await deleteDraftInvoice(stripe, stripeInvoice.id);
      await supa.from("invoices").update({
        stripe_invoice_id: null,
        pushed_to_stripe_at: null,
        stripe_push_status: "error",
        stripe_push_error: "Stripe calculated the invoice at $0.00 before finalization; push stopped to avoid creating a paid $0 invoice.",
      } as any).eq("id", invoice_id);
      return new Response(JSON.stringify({
        error: "Stripe calculated this invoice at $0.00 before finalization, so Recouply stopped the push. Check the linked Stripe customer for credits/balance settings, then retry.",
        code: "stripe_calculated_zero",
        stripe_invoice_id: stripeInvoice.id,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (finalize) {
      const finalized = await stripe.invoices.finalizeInvoice(stripeInvoice.id);
      if ((finalized.total ?? 0) <= 0 || (finalized.amount_due ?? finalized.total ?? 0) <= 0) {
        await supa.from("invoices").update({
          stripe_push_status: "error",
          stripe_push_error: "Stripe finalized the invoice at $0.00; customer credits may have been applied.",
        } as any).eq("id", invoice_id);
        return new Response(JSON.stringify({
          error: "Stripe finalized this invoice at $0.00. The linked Stripe customer likely has credits that Stripe auto-applied.",
          code: "stripe_finalized_zero",
          stripe_invoice_id: stripeInvoice.id,
        }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      await supa.from("invoices").update({
        stripe_push_status: "finalized",
      } as any).eq("id", invoice_id);
    }

    return new Response(JSON.stringify({ ok: true, stripe_invoice_id: stripeInvoice.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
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
        await supa2.from("invoices").update({ stripe_push_status: "error", stripe_push_error: msg } as any).eq("id", body.invoice_id);
      }
    } catch { /* noop */ }
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
