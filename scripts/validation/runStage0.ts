import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { collectLint } from "./lintRatchet";
import { collectTypes } from "./typeRatchet";
import { makeBaseline, newDiagnostics, type Diagnostic, type DiagnosticBaseline } from "./diagnostics";
import { assertInventory, aggregateExit, discoverTests, type Inventory, type TestFile } from "./testInventory";

const baselineRevision = "eabd3fcf1834dd533c8e2db275608b0304b0628a";
const directory = mkdtempSync(join(tmpdir(), "recouply-stage0-"));
const environment: NodeJS.ProcessEnv = { PATH: process.env.PATH, HOME: process.env.HOME, CI: "1", TZ: "UTC",
  VITE_SUPABASE_URL: "http://127.0.0.1:1", VITE_SUPABASE_PUBLISHABLE_KEY: "stage0-not-a-credential" };
interface SuiteResult { runner: "domain" | "ui"; code: number; tests: number; files: TestFile[] }
function execute(command: string, args: string[], log: string) {
  const result = spawnSync(command, args, { env: environment, encoding: "utf8", timeout: 180_000, maxBuffer: 16 * 1024 * 1024 });
  writeFileSync(join(directory, log), `${result.stdout ?? ""}\n${result.stderr ?? ""}`);
  if (result.error) console.error(result.error.message);
  return result.status ?? 1;
}
function domain(): SuiteResult {
  const report = join(directory, "domain.xml");
  let code = execute("bun", ["test", "tests", "--preload", "./scripts/validation/offline.ts", "--reporter=junit", `--reporter-outfile=${report}`], "domain.log");
  const counts = new Map<string, string[]>();
  try {
    const xml = readFileSync(report, "utf8");
    if (/skipped="[1-9]|failures="[1-9]|<skipped\b|<failure\b/.test(xml)) code = 1;
    for (const match of xml.matchAll(/<testcase\b[^>]*>/g)) {
      const path = /\bfile="([^"]+)"/.exec(match[0])?.[1];
      const name = /\bname="([^"]*)"/.exec(match[0])?.[1];
      if (path && name !== undefined) {
        const decoded = name.replaceAll("&quot;", '"').replaceAll("&apos;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
        counts.set(path, [...(counts.get(path) ?? []), decoded]);
      }
    }
  } catch { code = 1; }
  const files: TestFile[] = [...counts].map(([path, names]) => ({ path, tests: names.length, names, runner: "domain" }));
  return { runner: "domain", code, tests: files.reduce((sum, file) => sum + file.tests, 0), files };
}
function ui(): SuiteResult {
  const report = join(directory, "ui.json");
  let code = execute("node", ["node_modules/vitest/vitest.mjs", "run", "--config", "vitest.stage0.config.ts", "--maxWorkers=2", "--reporter=json", `--outputFile=${report}`], "ui.log");
  let files: TestFile[] = [];
  try {
    const result = JSON.parse(readFileSync(report, "utf8")) as { success: boolean; numPendingTests: number; numTodoTests?: number;
      testResults: { name: string; assertionResults: { status: string; fullName: string }[] }[] };
    if (!result.success || result.numPendingTests > 0 || (result.numTodoTests ?? 0) > 0) code = 1;
    files = result.testResults.map((file) => ({ path: relative(process.cwd(), file.name), runner: "ui", tests: file.assertionResults.length, names: file.assertionResults.map((item) => item.fullName) }));
  } catch { code = 1; }
  return { runner: "ui", code, tests: files.reduce((sum, file) => sum + file.tests, 0), files };
}
function checkDiagnostics(name: "lint" | "type", diagnostics: Diagnostic[]): number {
  const baseline = JSON.parse(readFileSync(`docs/engineering/${name}-baseline.json`, "utf8")) as DiagnosticBaseline;
  const fresh = newDiagnostics(diagnostics, baseline);
  const errors = fresh.filter((d) => d.severity === "error" || (d.path.startsWith("scripts/validation/") || d.path.startsWith("tests/characterization/")) ||
    (d.rule === "react-hooks/exhaustive-deps" && d.path.startsWith("src/")));
  writeFileSync(join(directory, `${name}-new.json`), JSON.stringify(fresh, null, 2));
  console.log(`${name}: ${diagnostics.length} existing/current diagnostics; ${errors.length} new blocking diagnostics`);
  return errors.length ? 1 : 0;
}
async function main() {
  if (process.argv.includes("--capture-lint") || process.argv.includes("--capture-types")) {
    const name = process.argv.includes("--capture-lint") ? "lint" : "type";
    if (name === "type" && process.env.STAGE0_CI_BASELINE_REVIEW !== "1") throw new Error("Type capture requires approved CI baseline review");
    const diagnostics = name === "lint" ? await collectLint() : collectTypes();
    const baseline = makeBaseline(diagnostics, baselineRevision);
    writeFileSync(`docs/engineering/${name}-baseline.json`, JSON.stringify(baseline, null, 2) + "\n");
    writeFileSync(join(directory, `${name}-diagnostics.json`), JSON.stringify(diagnostics, null, 2));
    console.log(`${name} capture: ${baseline.errors} errors, ${baseline.warnings} warnings; review before accepting`);
    return;
  }
  const suites = [domain(), ui()];
  const codes = suites.map((suite) => suite.code);
  try {
    assertInventory(JSON.parse(readFileSync("docs/engineering/stage0-test-inventory.json", "utf8")) as Inventory, discoverTests(), suites.flatMap((suite) => suite.files));
  } catch (error) { console.error(error instanceof Error ? error.message : "Inventory failure"); codes.push(1); }
  for (const suite of suites) console.log(`${suite.runner}: ${suite.tests} tests, ${suite.files.length} files, ${suite.code === 0 ? "passed" : "FAILED"}`);
  console.log(`Combined: ${suites.reduce((sum, suite) => sum + suite.tests, 0)} tests`);
  let blocked = false;
  if (!process.argv.includes("--tests-only")) {
    codes.push(checkDiagnostics("lint", await collectLint()));
    const typeBaseline = JSON.parse(readFileSync("docs/engineering/type-baseline.json", "utf8")) as DiagnosticBaseline;
    if (typeBaseline.state === "pending") { blocked = true; console.error("BLOCKED: reviewed CI type baseline not captured; no type clearance claimed"); }
    else codes.push(checkDiagnostics("type", collectTypes()));
  }
  const code = aggregateExit(codes) || (blocked ? 2 : 0);
  writeFileSync(join(directory, "summary.json"), JSON.stringify({ suites, blocked, exitCode: code }, null, 2));
  process.exitCode = code;
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : "Validation failed"); process.exitCode = 1; })
  .finally(() => console.log(`Sanitized validation evidence: ${directory}`));
