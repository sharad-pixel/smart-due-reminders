import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "npm:@lovable.dev/ai-gateway";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { z } from "https://esm.sh/zod@3.23.8";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const BodySchema = z.object({
  fileType: z.enum(["invoice_aging", "payments", "accounts"]),
  totalRows: z.number().int().min(0).max(100000),
  score: z.number().min(0).max(100),
  outreachReadyPct: z.number().nullable(),
  matchReadyPct: z.number().nullable(),
  mappedFields: z.array(z.string().max(80)).max(80),
  checkCounts: z.record(z.object({ label: z.string().max(200), severity: z.enum(["blocker", "warning"]), count: z.number() })),
  sampleRows: z.array(z.record(z.unknown())).max(30),
});

const LEVELS = ["Ready", "Needs attention", "Not ready"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: { user } } = await admin.auth.getUser(auth.replace("Bearer ", "").trim());
    if (!user) return json({ error: "Unauthorized" }, 401);

    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const b = parsed.data;
    const sample = JSON.stringify(b.sampleRows).slice(0, 20000);

    const typeLabel = b.fileType === "invoice_aging" ? "invoices" : b.fileType;
    const instructions = `You are a finance data quality analyst for Recouply.ai, an AI revenue intelligence platform. Assess an upload of ${typeLabel} before import.
Judge readiness for (1) automated customer outreach (needs correct account linkage, valid contact emails, sensible due dates and balances) and (2) payment matching (payments need an invoice reference that exists, positive amounts, valid dates).
Use only the statistics and sample rows given. Do not invent numbers. Look for anomalies the rule checks may miss: inconsistent currencies, odd date formats (day/month swaps), placeholder values (TBD, N/A, test), round-number or outlier amounts, generic emails (noreply), mixed customers under one ID, payments larger than typical invoices.
Keep each item short and actionable for a non-technical finance user.`;

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: `Rule-based checkpoint results:\n${JSON.stringify({ totalRows: b.totalRows, qualityScore: b.score, outreachReadyPct: b.outreachReadyPct, matchReadyPct: b.matchReadyPct, mappedFields: b.mappedFields, checkCounts: b.checkCounts })}\n\nSample rows (flagged rows first):\n${sample}`,
      text: {
        format: {
          type: "json_schema",
          name: "data_quality_assessment",
          strict: true,
          schema: {
            type: "object",
            properties: {
              summary: { type: "string" },
              outreach_readiness: { type: "string", enum: LEVELS },
              matching_readiness: { type: "string", enum: LEVELS },
              findings: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    impact: { type: "string", enum: ["High", "Medium", "Low"] },
                    recommendation: { type: "string" },
                  },
                  required: ["title", "impact", "recommendation"],
                  additionalProperties: false,
                },
              },
            },
            required: ["summary", "outreach_readiness", "matching_readiness", "findings"],
            additionalProperties: false,
          },
        },
      },
    });

    let out = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") out += ev.delta;
      else if (ev.type === "response.output_text.done" && !out) out = ev.text;
    }
    if (!out.trim()) return json({ error: "The AI review returned no result. Please try again." }, 502);
    return json({ assessment: JSON.parse(out) });
  } catch (e) {
    if (e instanceof PaymentRequiredError) return json({ error: "AI credits are used up. Add credits to run the AI review." }, 402);
    if (e instanceof RateLimitError) return json({ error: "Too many AI requests right now. Try again in a minute." }, 429);
    if (e instanceof GatewayError) {
      console.error("gateway error", e.code, e.ids);
      return json({ error: "The AI review is unavailable right now." }, 502);
    }
    console.error(e);
    return json({ error: "Could not complete the AI review." }, 500);
  }
});
