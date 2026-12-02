// Link a Recouply debtor (account) to a Stripe customer.
// Supports actions: search, link, create, unlink.
// Prevents duplicates: unique index on (user_id, stripe_customer_id) + email dedupe on create.
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { resolveStripeContext } from "../_shared/stripeAuth.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { emailsMatch, validateEmailConnection } from "../_shared/customerEmailMatch.ts";

const BodySchema = z.object({
  action: z.enum(["search", "link", "connect_email", "create", "unlink"]).default("search"),
  debtor_id: z.string().uuid(),
  query: z.string().max(255).optional(),
  stripe_customer_id: z.string().regex(/^cus_[A-Za-z0-9]+$/).optional(),
  confirmed: z.boolean().optional(),
  email: z.string().max(255).nullable().optional(),
  name: z.string().max(255).optional(),
  force_create: z.boolean().optional(),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { supa, user, accountId, stripeKey } = await resolveStripeContext(
      req.headers.get("Authorization"),
    );
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: "Invalid customer connection request", details: parsed.error.flatten().fieldErrors }, 400);
    const body = parsed.data;
    const action = body.action;
    const debtorId = body.debtor_id;

    // Load debtor scoped to effective account
    const { data: debtor, error: debtorErr } = await supa
      .from("debtors")
      .select("id, user_id, name, company_name, email, stripe_customer_id")
      .eq("id", debtorId)
      .eq("user_id", accountId)
      .maybeSingle();

    if (debtorErr) throw debtorErr;
    if (!debtor) return json({ error: "Debtor not found" }, 404);

    // ---------- SEARCH ----------
    if (action === "search") {
      const query: string = (body.query || debtor.email || debtor.company_name || debtor.name || "").trim();
      if (!query) return json({ candidates: [], current: debtor.stripe_customer_id });

      let candidates: Array<any> = [];

      // Direct id lookup (cus_...)
      if (/^cus_[A-Za-z0-9]+$/.test(query)) {
        try {
          const c = await stripe.customers.retrieve(query);
          if (c && !(c as any).deleted) candidates.push(c);
        } catch (_) { /* ignore */ }
      }

      // Email exact
      if (query.includes("@")) {
        const byEmail = await stripe.customers.list({ email: query.toLowerCase(), limit: 15 });
        candidates.push(...byEmail.data);
      }

      // Fuzzy search by name/email substring
      if (!candidates.length || !query.includes("@")) try {
        const esc = query.replace(/'/g, "\\'");
        const search = await stripe.customers.search({
          query: `name~'${esc}' OR email~'${esc}'`,
          limit: 10,
        });
        candidates.push(...search.data);
      } catch (_) { /* search index may be cold */ }

      // Dedupe by id
      const seen = new Set<string>();
      candidates = candidates.filter((c) => (c.id && !seen.has(c.id) && seen.add(c.id)));

      // Mark which are already linked to another debtor in this account
      const ids = candidates.map((c) => c.id);
      let takenMap = new Map<string, string>();
      if (ids.length) {
        const { data: taken } = await supa
          .from("debtors")
          .select("id, name, company_name, email, stripe_customer_id")
          .eq("user_id", accountId)
          .in("stripe_customer_id", ids);
        if (taken === null) throw new Error("Unable to check existing customer connections");
        (taken || []).forEach((d: any) => {
          if (d.id !== debtor.id) takenMap.set(d.stripe_customer_id, d.company_name || d.name || d.id);
        });
      }

      return json({
        current: debtor.stripe_customer_id,
        candidates: candidates.map((c) => ({
          id: c.id,
          email: c.email,
          name: c.name,
          created: c.created,
          taken_by: takenMap.get(c.id) || null,
          email_match: emailsMatch(debtor.email, c.email),
        })),
      });
    }

    // Matching is read-only until the user confirms the specific customer.
    if (action === "connect_email") {
      if (!body.stripe_customer_id) return json({ error: "Stripe customer required" }, 400);
      if (body.confirmed !== true) return json({ error: "Confirm that both records belong to the same customer" }, 400);
      const customer = await stripe.customers.retrieve(body.stripe_customer_id);
      if (customer.deleted) return json({ error: "Customer not found in Stripe" }, 404);
      const validation = validateEmailConnection(body.confirmed, debtor.email, customer.email);
      if (validation) return json({ error: validation }, 400);
      const { data, error } = await supa.rpc("confirm_stripe_email_connection", {
        p_actor_id: user.id,
        p_account_id: accountId,
        p_debtor_id: debtor.id,
        p_stripe_customer_id: customer.id,
        p_stripe_email: customer.email,
        p_confirmed: body.confirmed,
      });
      if (error) return json({ error: error.message }, error.code === "42501" ? 403 : 409);
      return json(data);
    }

    // ---------- LINK existing ----------
    if (action === "link") {
      const customerId = body.stripe_customer_id;
      if (!customerId) return json({ error: "stripe_customer_id required" }, 400);

      // Verify it exists in Stripe
      const c = await stripe.customers.retrieve(customerId);
      if (!c || (c as any).deleted) return json({ error: "Customer not found in Stripe" }, 404);

      // Duplicate check within this account
      const { data: dup } = await supa
        .from("debtors")
        .select("id, name, company_name")
        .eq("user_id", accountId)
        .eq("stripe_customer_id", customerId)
        .neq("id", debtor.id)
        .maybeSingle();
      if (dup) {
        return json({
          error: `This Stripe customer is already linked to "${dup.company_name || dup.name}".`,
        }, 409);
      }

      const { error: upErr } = await supa
        .from("debtors")
        .update({
          stripe_customer_id: customerId,
          stripe_customer_linked_at: new Date().toISOString(),
        })
        .eq("id", debtor.id)
        .eq("user_id", accountId);
      if (upErr) throw upErr;

      return json({ ok: true, stripe_customer_id: customerId });
    }

    // ---------- CREATE new (dedupe by email first) ----------
    if (action === "create") {
      const email = (body.email || debtor.email || "").trim();
      const name = (body.name || debtor.company_name || debtor.name || "").trim();
      if (!name) return json({ error: "Customer name required" }, 400);

      // Dedupe: check by email first
      if (email) {
        const existing = await stripe.customers.list({ email, limit: 1 });
        if (existing.data.length && !body.force_create) {
          return json({
            duplicate: true,
            candidate: {
              id: existing.data[0].id,
              email: existing.data[0].email,
              name: existing.data[0].name,
            },
            message: "A Stripe customer with this email already exists. Link it instead or confirm to create a new one.",
          }, 200);
        }
      }

      const created = await stripe.customers.create({
        email: email || undefined,
        name,
        metadata: {
          recouply_debtor_id: debtor.id,
          recouply_account_id: accountId,
        },
      });

      const { error: upErr } = await supa
        .from("debtors")
        .update({
          stripe_customer_id: created.id,
          stripe_customer_linked_at: new Date().toISOString(),
        })
        .eq("id", debtor.id)
        .eq("user_id", accountId);
      if (upErr) throw upErr;

      return json({ ok: true, stripe_customer_id: created.id, created: true });
    }

    // ---------- UNLINK ----------
    if (action === "unlink") {
      const { error: upErr } = await supa
        .from("debtors")
        .update({ stripe_customer_id: null, stripe_customer_linked_at: null })
        .eq("id", debtor.id)
        .eq("user_id", accountId);
      if (upErr) throw upErr;
      return json({ ok: true });
    }

    return json({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[link-debtor-to-stripe]", msg);
    return json({ error: msg }, /authorization|authenticated/i.test(msg) ? 401 : 500);
  }
});
