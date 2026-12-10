import { describe, expect, test } from "bun:test";
import { accountLogoDomain } from "../src/lib/accounts/accountLogo";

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
});