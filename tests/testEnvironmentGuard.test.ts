import { describe, expect, test } from "bun:test";
import { assertIsolatedEnvironment, PRODUCTION_PROJECT_REF } from "../scripts/testEnv/guard";
import { buildSyntheticDataset } from "../scripts/testEnv/syntheticData";

const ok = { TEST_PROJECT_REF: "testref123", TEST_SUPABASE_URL: "https://testref123.supabase.co", TEST_EMAIL_SINK: "inbox@example.com" };

describe("test environment tripwire", () => {
  test("refuses when no test target is set", () => {
    expect(() => assertIsolatedEnvironment({})).toThrow();
  });
  test("refuses the live backend by ref or URL", () => {
    expect(() => assertIsolatedEnvironment({ ...ok, TEST_PROJECT_REF: PRODUCTION_PROJECT_REF })).toThrow();
    expect(() => assertIsolatedEnvironment({ ...ok, TEST_SUPABASE_URL: `https://${PRODUCTION_PROJECT_REF}.supabase.co` })).toThrow();
  });
  test("refuses without a test inbox", () => {
    expect(() => assertIsolatedEnvironment({ ...ok, TEST_EMAIL_SINK: "" })).toThrow();
  });
  test("accepts a separate backend with a test inbox", () => {
    expect(assertIsolatedEnvironment(ok).projectRef).toBe("testref123");
  });
});

describe("synthetic data", () => {
  test("uses undeliverable addresses and consistent balances", () => {
    const { debtors, invoices } = buildSyntheticDataset();
    expect(debtors.every((d) => d.email.endsWith("@example.test"))).toBe(true);
    expect(invoices.every((i) => (i.status === "Paid" ? i.amount_outstanding === 0 : i.amount_outstanding > 0 && i.amount_outstanding <= i.amount))).toBe(true);
  });
  test("is deterministic", () => {
    expect(buildSyntheticDataset(7)).toEqual(buildSyntheticDataset(7));
  });
});
