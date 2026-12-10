export type StripeInvoiceBalanceStatus = string | null | undefined;

/** Stripe outcomes that cannot carry a collectible remaining balance. */
export function isTerminalStripeInvoiceStatus(status: StripeInvoiceBalanceStatus): boolean {
  return ["paid", "void", "uncollectible"].includes((status ?? "").toLowerCase());
}

/**
 * Return Stripe's actual remaining amount, never its original amount due.
 * Terminal invoices are explicitly zeroed so provider responses cannot reopen them.
 */
export function getStripeOutstandingMinor(
  status: StripeInvoiceBalanceStatus,
  amountRemaining: number | null | undefined,
): number {
  if (isTerminalStripeInvoiceStatus(status)) return 0;
  return Number(amountRemaining ?? 0);
}
