import { expect, test } from "bun:test";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { ESLint } from "eslint";
import { aggregateExit } from "../scripts/validation/testInventory";
const env = { PATH: process.env.PATH, HOME: process.env.HOME, CI: "1" };
test("a real failing Bun fixture makes the combined gate fail even when Vitest passes", () => {
  const directory = mkdtempSync(join(tmpdir(), "stage0-bun-failure-"));
  try {
    const file = join(directory, "injected.test.ts");
    writeFileSync(file, 'import {test,expect} from "bun:test"; test("injected",()=>expect(1).toBe(2));');
    const run = spawnSync("bun", ["test", file], { env, encoding: "utf8", timeout: 30_000 });
    expect(run.status).toBe(1);
    expect(aggregateExit([run.status ?? 1, 0])).toBe(1);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
test("a real failing Vitest fixture makes the combined gate fail even when Bun passes", () => {
  const directory = mkdtempSync(join(tmpdir(), "stage0-vitest-failure-"));
  try {
    writeFileSync(join(directory, "injected.test.ts"), 'test("injected",()=>expect(1).toBe(2));');
    const config = join(directory, "vitest.config.mjs");
    writeFileSync(config, `export default {root:${JSON.stringify(directory)},test:{globals:true,environment:"node",include:["injected.test.ts"],maxWorkers:1}};`);
    const run = spawnSync("node", ["node_modules/vitest/vitest.mjs", "run", "--config", config, "--configLoader", "native"], { env, encoding: "utf8", timeout: 30_000 });
    expect(run.status).toBe(1);
    expect(`${run.stdout}${run.stderr}`).toContain("injected");
    expect(aggregateExit([0, run.status ?? 1])).toBe(1);
  } finally { rmSync(directory, { recursive: true, force: true }); }
}, 40_000);
test("the actual lint configuration catches newly introduced explicit-any debt", async () => {
  const results = await new ESLint().lintText("const injected: any = 1;", { filePath: "src/stage0-injected.ts" });
  expect(results.flatMap((result) => result.messages).some((message) => message.ruleId === "@typescript-eslint/no-explicit-any" && message.severity === 2)).toBe(true);
});
