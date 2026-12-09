import { describe, it, expect } from "vitest";
import { CONSULTING_SERVICES, findPackage, O2C_SERVICE } from "./consultingServices";

describe("consulting services", () => {
  it("each service offers three packages with scope and deliverables", () => {
    for (const s of CONSULTING_SERVICES) {
      expect(s.packages).toHaveLength(3);
      for (const p of s.packages) {
        expect(p.includes.length).toBeGreaterThan(0);
        expect(p.deliverables.length).toBeGreaterThan(0);
      }
    }
  });
  it("packages show no prices", () => {
    expect(JSON.stringify(CONSULTING_SERVICES.map((s) => s.packages))).not.toMatch(/\$\s?\d/);
  });
  it("finds a package only by a known id", () => {
    expect(findPackage(O2C_SERVICE, "o2c-assessment")?.name).toBe("O2C Assessment");
    expect(findPackage(O2C_SERVICE, "nope")).toBeUndefined();
  });
});
