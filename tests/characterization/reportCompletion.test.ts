import { expect, test } from "bun:test";
import { chargeReportRefresh, reportRefreshRequestId } from "../../supabase/functions/_shared/reportCredits";

test("H8 current helper reports one credit on an already-charged RPC response; readable completion is outside its contract", async () => {
  const reference = crypto.randomUUID();
  const calls: string[] = [];
  const client = { rpc: async (_name: string, args: { p_request_id: string }) => {
    calls.push(args.p_request_id); return { error: null, data: { already_charged: true } };
  } };
  expect(await chargeReportRefresh(client, "synthetic-account", "synthetic-user", reference, "Synthetic report")).toBe(1);
  expect(calls).toEqual([reference]);
});
test("H8 debit failure rejects rather than falsely completing the helper", async () => {
  await expect(chargeReportRefresh({ rpc: async () => ({ error: { message: "synthetic denied" } }) }, "a", "u", crypto.randomUUID(), "Synthetic")).rejects.toThrow("synthetic denied");
});
test("H8 same explicit operation ID remains stable; separate explicit refresh creates a different ID", () => {
  const id = crypto.randomUUID();
  expect(reportRefreshRequestId(id)).toBe(id);
  expect(reportRefreshRequestId(undefined)).not.toBe(id);
});
