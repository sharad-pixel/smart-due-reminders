import { describe, expect, test } from "bun:test";
import {
  calculateCreditUtilization,
  cleanDomainInput,
  parseCreditAssessmentData,
  parseCreditLimitInput,
  suggestDomainFromEmail,
} from "../src/lib/creditLimit";

describe("parseCreditLimitInput", () => {
  test("parses empty string as null limit", () => {
    expect(parseCreditLimitInput("")).toEqual({ value: null, error: null });
  });

  test("parses formatted currency strings cleanly", () => {
    expect(parseCreditLimitInput("$25,000.50")).toEqual({ value: 25000.5, error: null });
    expect(parseCreditLimitInput("50000")).toEqual({ value: 50000, error: null });
  });

  test("rejects negative, non-numeric, and out-of-range values", () => {
    expect(parseCreditLimitInput("-500").error).toBeTruthy();
    expect(parseCreditLimitInput("abc").error).toBeTruthy();
    expect(parseCreditLimitInput("2000000000").error).toBeTruthy();
  });
});

describe("calculateCreditUtilization", () => {
  test("returns unconfigured when credit limit is null or zero", () => {
    const m = calculateCreditUtilization(10000, null, 5000);
    expect(m.status).toBe("unconfigured");
    expect(m.utilizationPct).toBeNull();
    expect(m.exceedsOnExpansion).toBe(false);
  });

  test("flags warning at 80%+ utilization and detects expansion breach", () => {
    const m = calculateCreditUtilization(42000, 50000, 15000);
    expect(m.status).toBe("warning");
    expect(m.utilizationPct).toBe(84);
    expect(m.availableCredit).toBe(8000);
    expect(m.isOverLimit).toBe(false);
    expect(m.exceedsOnExpansion).toBe(true);
    expect(m.overLimitAmount).toBe(7000);
    expect(m.projectedUtilizationPct).toBe(114);
  });

  test("flags critical when open balance already exceeds credit limit", () => {
    const m = calculateCreditUtilization(60000, 50000);
    expect(m.status).toBe("critical");
    expect(m.isOverLimit).toBe(true);
    expect(m.overLimitAmount).toBe(10000);
  });
});

describe("suggestDomainFromEmail, cleanDomainInput, and parseCreditAssessmentData", () => {
  test("extracts corporate domain and ignores free email providers", () => {
    expect(suggestDomainFromEmail("cfo@AcmeCorp.com")).toBe("acmecorp.com");
    expect(suggestDomainFromEmail("owner@gmail.com")).toBeNull();
    expect(suggestDomainFromEmail("user@outlook.com")).toBeNull();
    expect(suggestDomainFromEmail(null)).toBeNull();
  });

  test("strips protocol, www, and path from domain input", () => {
    expect(cleanDomainInput("https://www.Recouply.ai/pricing?ref=1")).toBe("recouply.ai");
  });

  test("validates stored credit assessment JSON shape safely", () => {
    expect(parseCreditAssessmentData(null)).toBeNull();
    expect(parseCreditAssessmentData("invalid")).toBeNull();
    expect(parseCreditAssessmentData({ domain: "acme.com" })).toBeNull();
    const valid = parseCreditAssessmentData({
      domain: "acme.com",
      assessed_at: "2026-12-05T19:00:00Z",
      website_verified: true,
      pages_analyzed: ["https://acme.com"],
      company_profile: {
        company_name: "Acme",
        industry: "SaaS / Software",
        employee_count_range: "51-200",
        employee_estimate_detail: "~120 employees",
        annual_revenue_range: "10M-50M",
        annual_revenue_detail: "$15M-$25M",
        headquarters: "Austin, TX",
        founded_year: "2018",
        ownership_type: "Private",
        business_model: "B2B SaaS",
        public_summary: "Cloud software provider.",
      },
      credit_assessment: {
        recommended_credit_limit: 50000,
        credit_risk_rating: "Low",
        confidence: "Medium",
        recommended_payment_terms: "Net 30",
        rationale: "Healthy profile.",
        positive_signals: ["On-time payer"],
        risk_factors: [],
        expansion_guidance: "Standard Net 30 up to $50,000.",
        disclaimer: "Estimate only.",
      },
    });
    expect(valid?.domain).toBe("acme.com");
    expect(valid?.credit_assessment.recommended_credit_limit).toBe(50000);
  });
});