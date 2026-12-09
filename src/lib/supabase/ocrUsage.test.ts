import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { summarizeOcrUsage, type OcrUsageEvent } from "./ocrUsage";

const ev = (o: Partial<OcrUsageEvent>): OcrUsageEvent => ({
  id: "x", page_count: 1, total_cents: 0, unit_price_cents: 0, file_name: null, source: "s",
  contract_id: null, invoice_id: null, stripe_reported: false, created_at: "", ledger_id: null, ...o,
});

describe("summarizeOcrUsage", () => {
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
