/** Exact USD micro-units for bounded decimal prices. Never use floating-point money. */
export function usdMicros(value: string): bigint {
  if (!/^(0|[1-9]\d{0,11})(\.\d{1,6})?$/.test(value)) throw new Error('Invalid USD amount');
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 1_000_000n + BigInt(fraction.padEnd(6, '0'));
}
export function availableMicros(balance: bigint, reserved: bigint): bigint {
  if (balance < 0n || reserved < 0n || reserved > balance) throw new Error('Invalid wallet state');
  return balance - reserved;
}
export function permittedCharge(reservation: bigint, actual: bigint): bigint {
  if (actual < 0n || actual > reservation) throw new Error('Charge exceeds authorization');
  return actual;
}
export function validateProposedPrice(value: string): bigint {
  const amount = usdMicros(value);
  if (amount <= 0n || amount > 100_000_000_000n) throw new Error('Price must be greater than zero and at most $100,000');
  return amount;
}
