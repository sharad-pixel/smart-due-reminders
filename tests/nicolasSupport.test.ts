import { describe, expect, test } from "bun:test";
import { findNicolasAnswer } from "../src/lib/nicolasAnswers";
import { parseNicolasPreferences } from "../src/lib/nicolasPreferences";

describe("Nicolas support", () => {
  test("the reported basic pricing question returns free signup and credit pricing", () => {
    const reply = findNicolasAnswer("How much is the service", []);
    expect(reply.answer).toContain("free to create");
    expect(reply.answer).toContain("$0.80 per credit");
    expect(reply.answer).toContain("$999");
  });
  test("a follow-up price question uses the prior setup question", () => {
    expect(findNicolasAnswer("How much does it cost?", [], [{ role: "user", content: "Do you offer Stripe setup?" }]).answer).toContain("starts at $999");
  });
  test("one valid synonym does not require all keywords", () => {
    expect(findNicolasAnswer("How do I import invoices?", [{ keywords: ["import", "upload", "csv", "spreadsheet", "data center"], answer: "Use Data Center", confidence: 0.9 }]).answer).toBe("Use Data Center");
  });
  test("substring matches cannot answer unrelated questions", () => {
    expect(findNicolasAnswer("This is unclear", [{ keywords: ["hi"], answer: "Wrong match", confidence: 1 }]).answer).not.toBe("Wrong match");
  });
  test("specific phrases outrank generic topics", () => {
    expect(findNicolasAnswer("How do I apply payment?", [{ keywords: ["payment"], answer: "Generic", confidence: 1 }, { keywords: ["apply payment"], answer: "Specific", confidence: 0.8 }]).answer).toBe("Specific");
  });
  test("error questions do not automatically contact support", () => {
    expect(findNicolasAnswer("What does this error mean?", []).answer).not.toBe("__ESCALATE__");
    expect(findNicolasAnswer("I need human help", []).answer).toBe("__ESCALATE__");
  });
  test("turning off popups keeps manual chat enabled", () => {
    const prefs = parseNicolasPreferences(JSON.stringify({ popupsEnabled: false }));
    expect(prefs.popupsEnabled).toBe(false);
    expect(prefs.assistantEnabled).toBe(true);
  });
  test("existing saved assistant dismissal survives the new setting", () => {
    expect(parseNicolasPreferences('{"assistantEnabled":false}').assistantEnabled).toBe(false);
    expect(parseNicolasPreferences('{"assistantEnabled":false}').popupsEnabled).toBe(true);
  });
});