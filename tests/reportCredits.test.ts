import { expect, test } from "bun:test";
import { AI_REPORT_REFRESH_CREDITS, OCR_CREDITS_PER_PAGE, chargeReportRefresh, reportRefreshRequestId } from "../supabase/functions/_shared/reportCredits";

test("a report refresh costs exactly one credit", async () => {
  const client = { rpc: async () => ({ error: null }) };
  expect(await chargeReportRefresh(client, "account", "actor", crypto.randomUUID(), "Revenue risk")).toBe(1);
  expect(AI_REPORT_REFRESH_CREDITS).toBe(1);
});
test("OCR charges one credit for each processed page", () => {
  expect(3 * OCR_CREDITS_PER_PAGE).toBe(3);
});
test("shared report refresh reference is preserved for retry deduplication", () => {
  const id = crypto.randomUUID();
  expect(reportRefreshRequestId(id)).toBe(id);
  expect(() => reportRefreshRequestId("bad-reference")).toThrow();
});
test("billing failures cannot report successful refresh charging", async () => {
  await expect(chargeReportRefresh({ rpc: async () => ({ error: { message: "Insufficient credits" } }) }, "account", "actor", crypto.randomUUID(), "Report")).rejects.toThrow("Insufficient credits");
});