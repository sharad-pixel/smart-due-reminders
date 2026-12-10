export const AI_REPORT_REFRESH_CREDITS = 1;
export const OCR_CREDITS_PER_PAGE = 1;

export function reportRefreshRequestId(value: unknown): string {
  if (value == null) return crypto.randomUUID();
  if (typeof value !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("Invalid report refresh reference");
  }
  return value;
}

type ReportCreditClient = {
  rpc: (name: "charge_ai_report_refresh", args: { p_account_id: string; p_user_id: string; p_request_id: string; p_report_name: string }) => PromiseLike<{ error: { message: string } | null }>;
};

export async function chargeReportRefresh(client: ReportCreditClient, accountId: string, userId: string, requestId: string, reportName: string) {
  const { error } = await client.rpc("charge_ai_report_refresh", {
    p_account_id: accountId, p_user_id: userId, p_request_id: requestId, p_report_name: reportName,
  });
  if (error) throw new Error(`Report credit charge failed: ${error.message}`);
  return AI_REPORT_REFRESH_CREDITS;
}