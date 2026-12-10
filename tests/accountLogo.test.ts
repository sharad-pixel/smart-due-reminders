import { describe, expect, test } from "bun:test";
import { accountLogoDomain, resolveAccountLogoDomain } from "../src/lib/accounts/accountLogo";

describe("account logo domains", () => {
  test("extracts an account domain from its website", () => {
    expect(accountLogoDomain(" https://www.prolim.com/about ")).toBe("prolim.com");
    expect(accountLogoDomain("PROLIM.com")).toBe("prolim.com");
  });
  test("rejects missing, malformed and non-website values", () => {
    for (const value of [null, "", "localhost", "127.0.0.1", "user@example.com", "javascript://example.com", "https://user:pass@example.com", "bad domain.com"]) {
      expect(accountLogoDomain(value)).toBeNull();
    }
  });
  test("uses the saved website before assessment and email domains", () => {
    expect(resolveAccountLogoDomain("prolim.com", "other.com", "contact@third.com")).toBe("prolim.com");
  });
  test("uses the assessment website when the saved website is missing", () => {
    expect(resolveAccountLogoDomain(null, "https://www.prolim.com", "contact@other.com")).toBe("prolim.com");
  });
  test("uses the business email when neither website is saved", () => {
    expect(resolveAccountLogoDomain(null, null, "contact@prolim.com")).toBe("prolim.com");
  });
  test("does not use personal email providers as company logos", () => {
    expect(resolveAccountLogoDomain(null, null, "person@gmail.com")).toBeNull();
  });
});