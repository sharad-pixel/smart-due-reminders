import { describe, expect, test } from "bun:test";
import { safeRedirect } from "./safeRedirect.ts";

const fb = "https://recouply.ai/auth/reset-password";
describe("safeRedirect", () => {
  test("keeps Recouply addresses", () => {
    expect(safeRedirect("https://recouply.ai/auth/reset-password", fb)).toBe(fb);
    expect(safeRedirect("https://www.recouply.ai/x?y=1", fb)).toBe("https://www.recouply.ai/x");
  });
  test("refuses outside websites", () => {
    expect(safeRedirect("https://evil.example/auth/reset-password", fb)).toBe(fb);
    expect(safeRedirect("https://recouply.ai.evil.example/", fb)).toBe(fb);
    expect(safeRedirect("http://recouply.ai/x", fb)).toBe(fb);
    expect(safeRedirect("javascript:alert(1)", fb)).toBe(fb);
    expect(safeRedirect(undefined, fb)).toBe(fb);
  });
});
