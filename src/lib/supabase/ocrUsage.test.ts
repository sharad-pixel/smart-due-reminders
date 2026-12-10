import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { summarizeOcrUsage, type OcrUsageEvent } from "./ocrUsage";

const ev = (o: Partial<OcrUsageEvent>): OcrUsageEvent => ({
  id: "x", page_count: 1, total_cents: 0, unit_price_cents: 0, file_name: null, source: "s",
  contract_id: null, invoice_id: null, stripe_reported: false, created_at: "", ledger_id: null, ...o,
});

describe("summarizeOcrUsage", () => {
  it("a partial prepaid balance covers its portion before the remainder is overage", () => {
    const s = summarizeOcrUsage([ev({ page_count: 10, allocation: "mixed", prepaid_credits: 3, overage_credits: 7, reconciled_dollars: 9.4 })]);
    expect(s.prepaidPages).toBe(3);
    expect(s.overagePages).toBe(7);
    expect(s.prepaidDollars).toBeCloseTo(2.4);
    expect(s.overageDollars).toBe(7);
    expect(s.totalDollars).toBe(9.4);
  });
  it("prepaid and overage dollars use the ledger price and add up to the total", () => {
    const s = summarizeOcrUsage([
      ev({ page_count: 10, allocation: "prepaid", reconciled_dollars: 8 }),
      ev({ page_count: 5, allocation: "overage", reconciled_dollars: 6 }),
    ]);
    expect(s.prepaidDollars).toBe(8);
    expect(s.overageDollars).toBe(6);
    expect(s.totalDollars).toBe(14);
  });
});
