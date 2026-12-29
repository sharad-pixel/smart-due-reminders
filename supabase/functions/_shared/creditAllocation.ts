export const PREPAID_CREDIT_RATE = 0.8;
export const OVERAGE_CREDIT_RATE = 1;

export function remainingPlanCredits(allowance: number, invoiceCredits: number, serviceIncludedCredits: number) {
  return Math.max(0, allowance - Math.max(0, invoiceCredits) - Math.max(0, serviceIncludedCredits));
}

export function allocateUsageCredits(usage: number, included: number, balance: number) {
  const includedUsed = Math.min(Math.max(0, usage), Math.max(0, included));
  const excess = Math.max(0, usage - includedUsed);
  const prepaidUsed = Math.min(excess, Math.max(0, balance));
  return { includedUsed, prepaidUsed, overage: excess - prepaidUsed, remainingBalance: Math.max(0, balance - prepaidUsed) };
}
/** Remaining monthly AI credits: free invoice/contract tracking never consumes them. */
export function remainingAiPlanCredits(allowance: number, serviceIncludedCredits: number) {
  return Math.max(0, allowance - Math.max(0, serviceIncludedCredits));
}
