import { describe, expect, test } from "bun:test";
import { escapeContactText } from "../supabase/functions/send-admin-alert/contactNotification";

describe("quote notification rendering", () => {
  test("stored visitor text cannot inject email markup", () => {
    expect(escapeContactText('<a href="https://example.com">A&B</a>')).toBe("&lt;a href=&quot;https://example.com&quot;&gt;A&amp;B&lt;/a&gt;");
  });
  test("missing optional business fields render empty", () => {
    expect(escapeContactText(null)).toBe("");
  });
});