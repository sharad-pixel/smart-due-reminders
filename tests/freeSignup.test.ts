import { describe, expect, test } from "bun:test";
import { FREE_SIGNUP, hasWorkspaceAccess } from "../src/lib/freeSignup";
import { nicolasPricingAnswer } from "../src/lib/nicolasAnswers";

describe("free signup", () => {
  test("a free account keeps access with no trial end date", () => {
    expect(hasWorkspaceAccess({ subscription_status: "inactive" })).toBe(true);
    expect(hasWorkspaceAccess({ subscription_status: null })).toBe(true);
    expect(hasWorkspaceAccess({ subscription_status: "canceled" })).toBe(true);
    expect(hasWorkspaceAccess({ subscription_status: "active" })).toBe(true);
  });
  test("a failed subscription payment still locks the workspace", () => {
    expect(hasWorkspaceAccess({ subscription_status: "past_due" })).toBe(false);
    expect(hasWorkspaceAccess(null)).toBe(false);
  });
  test("pricing answers lead with free signup and pre-purchased AI credits", () => {
    const answer = nicolasPricingAnswer();
    expect(answer).toContain("free");
    expect(answer).toContain(FREE_SIGNUP.prepaidPerCredit);
    expect(answer).toContain("optional");
    expect(answer).not.toMatch(/trial|subscriptions start/i);
  });
});
