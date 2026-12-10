import { expect, test } from "bun:test";
import { assertInventory } from "../scripts/validation/testInventory";
test("replacing a baseline test with a new test cannot hide a removed test behind unchanged counts", () => {
  const file = { path: "tests/fixture.test.ts", runner: "domain" as const, tests: 1, names: ["baseline invariant"] };
  const inventory = { baselineTests: 1, files: [file] };
  const discovered = { domain: [file.path], ui: [] };
  expect(() => assertInventory(inventory, discovered, [file])).not.toThrow();
  expect(() => assertInventory(inventory, discovered, [{ ...file, names: ["replacement"] }])).toThrow("removed or renamed");
});
