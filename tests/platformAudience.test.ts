import { expect, test } from "bun:test";
import { AUDIENCE_IDS, PLATFORM_AUDIENCES, HERO_ROTATION_MS, nextOffering } from "../src/components/marketing/o2c/platformAudience";

test("platform supports all three business-size selections", () => {
  expect(AUDIENCE_IDS.map(id => PLATFORM_AUDIENCES[id].label)).toEqual(["Small Business", "Mid-Size", "Enterprise"]);
  expect(new Set(AUDIENCE_IDS.map(id => PLATFORM_AUDIENCES[id].features.join())).size).toBe(3);
});
test("hero gives readers twelve seconds between offerings", () => {
  expect(HERO_ROTATION_MS).toBe(12000);
});
test("previous and next controls wrap through all existing offerings", () => {
  expect(nextOffering(0, -1, 3)).toBe(2);
  expect(nextOffering(2, 1, 3)).toBe(0);
  expect(nextOffering(0, 1, 3)).toBe(1);
});