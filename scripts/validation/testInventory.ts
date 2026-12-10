import { readdirSync } from "node:fs";
import { join } from "node:path";
export type Runner = "domain" | "ui";
export interface TestFile { path: string; runner: Runner; tests: number; names?: string[] }
export interface Inventory { baselineTests: number; files: TestFile[] }
export function discoverTests(root = "."): Record<Runner, string[]> {
  const files: Record<Runner, string[]> = { domain: [], ui: [] };
  function walk(directory: string, runner: Runner) {
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (entry.isDirectory()) {
        if (path !== "tests/integration") walk(path, runner);
      } else if (/\.(test|spec)\.(ts|tsx)$/.test(path)) files[runner].push(path);
    }
  }
  walk("tests", "domain"); walk("src", "ui");
  return { domain: files.domain.sort(), ui: files.ui.sort() };
}
export function assertInventory(inventory: Inventory, discovered: Record<Runner, string[]>, actual: TestFile[]) {
  const expected = [...discovered.domain, ...discovered.ui];
  if (new Set(expected).size !== expected.length) throw new Error("Duplicate runner ownership");
  if (actual.length !== new Set(actual.map((f) => f.path)).size) throw new Error("Duplicate execution");
  if (inventory.files.reduce((sum, file) => sum + file.tests, 0) !== inventory.baselineTests) throw new Error("Invalid baseline total");
  for (const path of expected) {
    const result = actual.find((file) => file.path === path);
    const runner = discovered.domain.includes(path) ? "domain" : "ui";
    if (!result || result.tests <= 0 || result.runner !== runner) throw new Error(`Missing/empty/wrong runner: ${path}`);
  }
  for (const file of inventory.files) {
    if (!expected.includes(file.path)) throw new Error(`Baseline file removed: ${file.path}`);
    const result = actual.find((item) => item.path === file.path);
    if (!result || result.tests < file.tests) throw new Error(`Baseline tests missing: ${file.path}`);
    const names = [...(result.names ?? [])];
    for (const name of file.names ?? []) {
      const index = names.indexOf(name);
      if (index < 0) throw new Error(`Baseline test removed or renamed: ${file.path} (${name})`);
      names.splice(index, 1);
    }
  }
  if (actual.some((file) => !expected.includes(file.path))) throw new Error("Unexpected test execution");
}
export function aggregateExit(codes: readonly number[]): number {
  return codes.some((code) => code !== 0) ? 1 : 0;
}
