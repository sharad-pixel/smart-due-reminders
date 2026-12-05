import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "npm:@lovable.dev/ai-gateway";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { z } from "https://esm.sh/zod@3.23.8";
import { fetchDomainContext } from "../_shared/webDomainFetch.ts";

const INDUSTRIES = [
  "Accounting & Finance",
  "Advertising & Marketing",
  "Agriculture",
  "Automotive",
  "Construction",
  "Consulting",
  "E-commerce",
  "Education",
  "Energy & Utilities",
  "Engineering",
  "Food & Beverage",
  "Healthcare",
  "Hospitality & Travel",
  "Insurance",
  "IT & Technology",
  "Legal Services",
  "Logistics & Transportation",
  "Manufacturing",
  "Media & Entertainment",
  "Nonprofit",
  "Professional Services",
  "Real Estate",
  "Retail",
  "SaaS / Software",
  "Staffing & Recruiting",
  "Telecommunications",
  "Wholesale & Distribution",
  "Other",
];

const RequestSchema = z.object({
  domain: z.string().trim().min(3, "Enter a website domain").max(255),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "").trim();
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsedBody = RequestSchema.safeParse(await req.json());
    if (!parsedBody.success) {
      return new Response(
        JSON.stringify({ error: parsedBody.error.issues[0]?.message || "Invalid domain" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const domainData = await fetchDomainContext(parsedBody.data.domain);

    const instructions = `You extract accurate business profile and product/service offering details from a company's website so an AI receivables and customer outreach assistant can personalize communications naturally.

Rules:
- Base your extraction strictly on the provided live website text when available.
- Do not fabricate specific prices, certifications, awards, or client counts not present in the website content.
- Keep "business_description" clear, factual, outreach-ready, and strictly under 900 characters. Describe what the company provides, its core products/services, and how it helps customers — written in a professional voice suitable for personalizing invoice & payment outreach.
- Choose "industry" from this exact list when possible: ${INDUSTRIES.join(", ")}.
- If live website content could not be retrieved, provide a conservative best-effort summary only if the company is widely known, and keep claims factual and restrained.`;

    const userPrompt = domainData.websiteReachable
      ? `Domain: ${domainData.domain}\nPages fetched: ${domainData.pagesAnalyzed.join(", ")}\n\nLIVE WEBSITE CONTENT:\n${domainData.combinedContext}`
      : `Domain: ${domainData.domain}\nNote: ${domainData.fetchNotes}\nProvide best-effort public offerings information if this is a well-known business; otherwise keep fields conservative and clear that the website could not be read automatically.`;

    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: userPrompt,
      text: {
        format: {
          type: "json_schema",
          name: "business_offerings",
          strict: true,
          schema: {
            type: "object",
            properties: {
              business_name: { type: "string" },
              industry: { type: "string" },
              business_description: { type: "string" },
              key_offerings: {
                type: "array",
                items: { type: "string" },
              },
              target_customers: { type: "string" },
            },
            required: [
              "business_name",
              "industry",
              "business_description",
              "key_offerings",
              "target_customers",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    let outputText = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        outputText += event.delta;
      } else if (event.type === "response.output_text.done" && !outputText) {
        outputText = event.text;
      }
    }

    if (!outputText.trim()) {
      throw new Error("AI did not return structured business offerings.");
    }

    const extracted = JSON.parse(outputText);
    const cleanedDescription = String(extracted.business_description || "").trim().slice(0, 1000);
    const matchedIndustry = INDUSTRIES.includes(extracted.industry) ? extracted.industry : "Other";

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          domain: domainData.domain,
          business_name: String(extracted.business_name || "").trim(),
          industry: matchedIndustry,
          business_description: cleanedDescription,
          key_offerings: Array.isArray(extracted.key_offerings)
            ? extracted.key_offerings.map((item: unknown) => String(item).trim()).filter(Boolean).slice(0, 6)
            : [],
          target_customers: String(extracted.target_customers || "").trim(),
          website_verified: domainData.websiteReachable,
          pages_analyzed: domainData.pagesAnalyzed,
          fetch_notes: domainData.fetchNotes,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    if (error instanceof PaymentRequiredError) {
      return new Response(
        JSON.stringify({ error: "AI workspace credits are exhausted. Top up credits to continue." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (error instanceof RateLimitError) {
      return new Response(
        JSON.stringify({ error: "AI rate limit reached. Please try again shortly." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (error instanceof GatewayError) {
      console.error("[enrich-business-offerings] GatewayError:", error.code, error.httpStatus, error.ids);
      return new Response(
        JSON.stringify({ error: "AI analysis could not be completed right now. Please try again." }),
        { status: error.httpStatus || 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const message = error instanceof Error ? error.message : "Failed to pull business offerings from domain";
    console.error("[enrich-business-offerings] Error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});