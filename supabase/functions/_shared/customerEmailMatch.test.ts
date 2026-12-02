import { describe, expect, it } from "bun:test";
import { emailsMatch, validateEmailConnection } from "./customerEmailMatch";

describe("user-validated customer email connections", () => {
  it("requires explicit validation even when both emails match", () => {
    expect(validateEmailConnection(false, "customer@example.com", "customer@example.com")).toBe("Confirm that both records belong to the same customer");
    expect(validateEmailConnection("true", "customer@example.com", "customer@example.com")).toBe("Confirm that both records belong to the same customer");
  });
  it("accepts the same email with case and surrounding whitespace differences", () => {
    expect(validateEmailConnection(true, " Customer@Example.com ", "customer@example.com")).toBeNull();
  });
  it("rejects different emails even after confirmation", () => {
    expect(validateEmailConnection(true, "one@example.com", "two@example.com")).toBe("Customer emails do not match; review the records again");
  });
  it("never treats missing email addresses as a match", () => {
    expect(emailsMatch(null, null)).toBe(false);
    expect(emailsMatch(" ", " ")).toBe(false);
  });
});