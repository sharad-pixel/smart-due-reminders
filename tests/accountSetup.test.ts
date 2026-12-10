import { expect, test } from "bun:test";
import { accountSetupDomain, manualAccountProfile } from "../src/lib/accounts/accountSetup";

test("account setup without a domain skips AI and retains manual profile values", () => {
  expect(accountSetupDomain("", true)).toBeNull();
  expect(manualAccountProfile({ industry: " Engineering ", employee_count: "11-50", annual_revenue: "1M-10M", additional_context: "Manufactures industrial parts" })).toEqual({
    industry: "Engineering", employee_count: "11-50", annual_revenue: "1M-10M", additional_context: "Manufactures industrial parts",
  });
});
test("website enrichment requires a valid domain and user-selected permission", () => {
  expect(accountSetupDomain("https://www.prolim.com/about", true)).toBe("prolim.com");
  expect(accountSetupDomain("prolim.com", false)).toBeNull();
  expect(accountSetupDomain("javascript://example.com", true)).toBeNull();
});