import { TERMINAL_INVOICE_STATUSES } from "./invoiceStatuses";

const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/** Sum rounded persisted product totals, then tax and fees, without losing applied settlements. */
export function invoiceEditTotals(input: {
  productTotals: number[] | null;
  subtotal: number;
  tax: number;
  feePercent: number;
  fixedFee?: number;
  originalTotal: number;
  outstanding: number | null;
  status: string;
}) {
  const subtotal = input.productTotals === null
    ? round(input.subtotal)
    : round(input.productTotals.reduce((sum, total) => sum + round(total), 0));
  const tax = round(input.tax);
  const feePercent = Math.max(0, Math.min(100, input.feePercent));
  const fee = round(subtotal * feePercent / 100 + (input.fixedFee ?? 0));
  const total = round(subtotal + tax + fee);
  const settled = TERMINAL_INVOICE_STATUSES.some(status => status.toLowerCase() === input.status.toLowerCase());
  const applied = Math.max(0, round(input.originalTotal - (input.outstanding ?? input.originalTotal)));
  return { subtotal, tax, feePercent, fee, total, outstanding: settled ? 0 : Math.max(0, round(total - applied)) };
}