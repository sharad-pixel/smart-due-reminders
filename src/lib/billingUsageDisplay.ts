/** Presentation only: never changes persisted credit allocations or charges. */
export function billingUsageDisplay(input: {
  planName: string;
  adminOverride: boolean;
  allowance: number | string;
  includedUsed: number;
  overageCredits: number;
}) {
  const unlimited = input.allowance === "Unlimited" || Number(input.allowance) === -1;
  const allowance = Math.max(0, Number(input.allowance) || 0);
  const used = Math.max(0, input.includedUsed);
  const remaining = unlimited ? null : Math.max(0, allowance - used);
  const percentUsed = unlimited ? 0 : allowance > 0 ? Math.min(100, used / allowance * 100) : 0;
  // Recorded overages can survive a correction or a plan change. They do not
  // establish that the current plan allowance is exhausted.
  const overLimit = !unlimited && remaining === 0 && input.overageCredits > 0;
  return {
    planLabel: input.adminOverride ? "Admin override" : input.planName,
    unlimited,
    remaining,
    percentUsed,
    overLimit,
    nearLimit: !unlimited && allowance > 0 && percentUsed >= 80 && !overLimit,
    showUpgrade: !input.adminOverride && !unlimited,
  };
}