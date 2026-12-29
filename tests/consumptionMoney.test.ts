import { expect, test } from 'bun:test';
import { usdMicros, availableMicros, permittedCharge, validateProposedPrice } from '../supabase/functions/consumption-billing/money';
test('USD service prices retain exact six-decimal precision', () => {
  expect(usdMicros('0.10') * 100n).toBe(usdMicros('10'));
  expect(usdMicros('0.000001')).toBe(1n);
  for (const value of ['-1', 'NaN', 'Infinity', '1e3', '0.1234567']) expect(() => usdMicros(value)).toThrow();
});
test('reservations reduce available funds and cannot produce negative balances', () => {
  expect(availableMicros(usdMicros('10'), usdMicros('9.75'))).toBe(usdMicros('0.25'));
  expect(() => availableMicros(usdMicros('10'), usdMicros('10.25'))).toThrow();
});
test('successful settlement cannot exceed the customer-authorized hold', () => {
  expect(permittedCharge(usdMicros('0.25'), usdMicros('0.10'))).toBe(usdMicros('0.10'));
  expect(() => permittedCharge(usdMicros('0.25'), usdMicros('0.50'))).toThrow();
});
test('proposed prices are positive, bounded and do not lose decimal precision', () => {
  expect(validateProposedPrice('100000')).toBe(100_000_000_000n);
  expect(validateProposedPrice('0.000001')).toBe(1n);
  for (const value of ['0', '100000.000001', '-0.10', '0.1234567']) expect(() => validateProposedPrice(value)).toThrow();
});
