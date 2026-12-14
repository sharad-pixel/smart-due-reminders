import { expect, test } from "bun:test";
import { accountContactWrites, accountSetupDomain, fillEmptyBusinessFields, manualAccountProfile } from "../src/lib/accounts/accountSetup";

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

test("AI fills empty business fields without overwriting entered values or adding contact fields", () => {
  const current = { company_name: "Entered name", industry: "", city: "" };
  const result = fillEmptyBusinessFields(current, {
    company_name: "AI name",
    industry: "Software",
    city: "Austin",
    email: "ai-must-not-add-contacts@example.com",
  } as Partial<typeof current>);

  expect(result.values).toEqual({ company_name: "Entered name", industry: "Software", city: "Austin" });
  expect(result.values).not.toHaveProperty("email");
  expect(result.filledCount).toBe(2);
});

test("account creation updates the automatic primary and inserts only additional contacts", () => {
  const result = accountContactWrites([
    { name: "Primary Person", title: "CFO", email: "primary@example.com", phone: "", outreach_enabled: true },
    { name: "Second Person", title: "Controller", email: "second@example.com", phone: "+1-555-1234", outreach_enabled: false },
  ], "debtor-1", "user-1");

  expect(result.primaryUpdate).toMatchObject({ name: "Primary Person", email: "primary@example.com" });
  expect(result.additionalInserts).toHaveLength(1);
  expect(result.additionalInserts[0]).toMatchObject({
    debtor_id: "debtor-1",
    user_id: "user-1",
    name: "Second Person",
    is_primary: false,
    outreach_enabled: false,
  });
  expect(result.additionalInserts.some((contact) => contact.is_primary)).toBe(false);
});

test("manual profiles omit blank values", () => {
  expect(manualAccountProfile({ industry: " Software ", employee_count: "", annual_revenue: "1M-10M", additional_context: " " }))
    .toEqual({ industry: "Software", annual_revenue: "1M-10M" });
});