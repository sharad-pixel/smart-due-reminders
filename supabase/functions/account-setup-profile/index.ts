import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "npm:@lovable.dev/ai-gateway";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { z } from "https://esm.sh/zod@3.23.8";
import { effectiveAccountId, getCaller, guardAdminClient, jsonError } from "../_shared/accessGuard.ts";
import { chargeReportRefresh } from "../_shared/reportCredits.ts";
import { fetchDomainContext, normalizeDomain } from "../_shared/webDomainFetch.ts";

const EMPLOYEE_BUCKETS = ["", "1-10", "11-50", "51-200", "201-1000", "1001+"] as const;
const REVENUE_BUCKETS = ["", "<100K", "100K-500K", "500K-1M", "1M-10M", "10M-50M", "50M+"] as const;

const RequestSchema = z.object({
  domain: z.string().trim().min(3, "Enter a customer website domain").max(255),
  refresh_request_id: z.string().uuid("A valid request reference is required"),
});

const text = (value: unknown, maxLength = 1000) => String(value ?? "").trim().slice(0, maxLength);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const admin = guardAdminClient();
    const caller = await getCaller(req, admin);
    if (!caller || caller.isService) return jsonError(401, "Unauthorized");

    const parsed = RequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message || "Invalid website profile request");
    }

    const { domain, refresh_request_id } = parsed.data;
    normalizeDomain(domain); // Validate before charging so malformed domains are free.
    const accountId = await effectiveAccountId(admin, caller.userId);

    // This is a user-requested, one-credit AI profile. Charging first also deduplicates retries.
    await chargeReportRefresh(admin, accountId, caller.userId, refresh_request_id, "AI Account Setup Profile");

    const domainData = await fetchDomainContext(domain);
    const instructions = `You extract a new customer's business profile from public website content for review in an account setup form.

Rules:
- Use only supported public website facts and conservative, widely known public facts. Leave unknown values as empty strings.
- Never invent an address, employee count, revenue, founding year, or other specific fact.
- Do not extract or infer people's names, email addresses, phone numbers, contact details, billing-system IDs, or CRM IDs.
- company_name is the registered or clearly displayed trading business name.
- type is B2B when the company primarily sells to other businesses and B2C when it primarily sells to individual consumers; use an empty string when unclear.
- address is a single formatted business address. Populate address_line1, address_line2, city, state, postal_code and country only when specifically supported.
- industry is a concise business industry, not a list of offerings.
- notes is a short factual summary of headquarters, ownership, founding year, business model and key offerings when known.
- additional_context is a concise business profile describing products/services, customers and operating model.
- employee_count must be one of: ${EMPLOYEE_BUCKETS.join(", ")}. Use an empty string when no supported range is known.
- annual_revenue must be one of: ${REVENUE_BUCKETS.join(", ")}. Use an empty string when no supported range is known.`;

    const input = `CUSTOMER DOMAIN: ${domainData.domain}
WEBSITE FETCH STATUS: ${domainData.fetchNotes}
PAGES ANALYZED: ${domainData.pagesAnalyzed.join(", ") || "None"}

PUBLIC WEBSITE CONTENT:
${domainData.combinedContext || "(No website content could be retrieved.)"}`;

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input,
      text: {
        format: {
          type: "json_schema",
          name: "account_setup_business_profile",
          strict: true,
          schema: {
            type: "object",
            properties: {
              company_name: { type: "string" },
              type: { type: "string", enum: ["", "B2B", "B2C"] },
              industry: { type: "string" },
              address: { type: "string" },
              address_line1: { type: "string" },
              address_line2: { type: "string" },
              city: { type: "string" },
              state: { type: "string" },
              postal_code: { type: "string" },
              country: { type: "string" },
              notes: { type: "string" },
              employee_count: { type: "string", enum: [...EMPLOYEE_BUCKETS] },
              annual_revenue: { type: "string", enum: [...REVENUE_BUCKETS] },
              additional_context: { type: "string" },
            },
            required: [
              "company_name", "type", "industry", "address", "address_line1", "address_line2",
              "city", "state", "postal_code", "country", "notes", "employee_count",
              "annual_revenue", "additional_context",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    let outputText = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") outputText += event.delta;
      else if (event.type === "response.output_text.done" && !outputText) outputText = event.text;
    }
    if (!outputText.trim()) throw new Error("AI did not return a business profile.");

    const extracted = JSON.parse(outputText);
    const profile = {
      company_name: text(extracted.company_name, 200),
      type: extracted.type === "B2B" || extracted.type === "B2C" ? extracted.type : "",
      industry: text(extracted.industry, 200),
      address: text(extracted.address, 300),
      address_line1: text(extracted.address_line1, 200),
      address_line2: text(extracted.address_line2, 200),
      city: text(extracted.city, 120),
      state: text(extracted.state, 120),
      postal_code: text(extracted.postal_code, 40),
      country: text(extracted.country, 120),
      notes: text(extracted.notes, 1500),
      employee_count: EMPLOYEE_BUCKETS.includes(extracted.employee_count) ? extracted.employee_count : "",
      annual_revenue: REVENUE_BUCKETS.includes(extracted.annual_revenue) ? extracted.annual_revenue : "",
      additional_context: text(extracted.additional_context, 1500),
    };

    return new Response(JSON.stringify({
      success: true,
      profile,
      domain: domainData.domain,
      website_verified: domainData.websiteReachable,
      pages_analyzed: domainData.pagesAnalyzed,
      credits_charged: 1,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error: unknown) {
    if (error instanceof PaymentRequiredError) {
      return jsonError(402, "AI workspace credits are exhausted. Top up credits to continue.");
    }
    if (error instanceof RateLimitError) {
      return jsonError(429, "AI rate limit reached. Please try again shortly.");
    }
    if (error instanceof GatewayError) {
      console.error("[account-setup-profile] GatewayError:", error.code, error.httpStatus, error.ids);
      return jsonError(error.httpStatus || 502, "AI business profile could not be completed right now. Please try again.");
    }
    const message = error instanceof Error ? error.message : "Failed to read the business website";
    console.error("[account-setup-profile] Error:", message);
    return jsonError(message.startsWith("Report credit charge failed:") ? 402 : 400, message);
  }
});
