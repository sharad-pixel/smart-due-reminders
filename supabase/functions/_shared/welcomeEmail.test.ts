import { describe, expect, it } from "vitest";
import {
  buildWelcomeEmailContent,
  escapeEmailHtml,
  getWelcomeEmailRecipients,
  WELCOME_EMAIL_SUBJECT,
} from "./welcomeEmail.ts";

describe("new-user welcome email", () => {
  it("sends to the new user and copies support", () => {
    expect(getWelcomeEmailRecipients("New.User@example.com")).toEqual({
      to: ["New.User@example.com"],
      cc: ["support@recouply.ai"],
    });
  });

  it("does not duplicate support when support is the new-user recipient", () => {
    expect(getWelcomeEmailRecipients("Support@recouply.ai").cc).toEqual([]);
  });

  it("uses current Revenue Intelligence positioning and app onboarding", () => {
    const { html } = buildWelcomeEmailContent({ userName: "Alex", companyName: "Acme Services" });
    expect(WELCOME_EMAIL_SUBJECT).toBe("Welcome to Recouply.ai — AI Revenue Intelligence");
    expect(html).toContain("AI Revenue Intelligence");
    expect(html).toContain("The Order to Cash Operating Model");
    expect(html).toContain("https://recouply.ai/hub");
    expect(html).toContain("Connect Stripe or QuickBooks");
    expect(html).toContain("Acme Services");
    expect(html).not.toContain("Revenue Intelligence CRM");
    expect(html).not.toContain("CashOps");
  });

  it("escapes user-controlled names in HTML but keeps readable plain text", () => {
    const { html, text } = buildWelcomeEmailContent({ userName: `<img src=x onerror="alert(1)">` });
    expect(html).not.toContain(`<img src=x onerror=`);
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(text).toContain("Hi <img");
    expect(escapeEmailHtml(`A&B`)).toBe("A&amp;B");
  });
});
