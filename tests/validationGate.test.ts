import { describe, expect, test } from "bun:test";
import { aggregateExit, assertInventory, type Inventory, type TestFile } from "../scripts/validation/testInventory";
import { makeBaseline, newDiagnostics, type Diagnostic } from "../scripts/validation/diagnostics";
import ts from "typescript";

const inventory: Inventory = { baselineTests: 2, files: [{ path: "tests/a.test.ts", runner: "domain", tests: 1 }, { path: "src/a.test.ts", runner: "ui", tests: 1 }] };
const discovered = { domain: ["tests/a.test.ts"], ui: ["src/a.test.ts"] };
const actual: TestFile[] = [...inventory.files];
const diagnostic: Diagnostic = { path: "src/a.ts", rule: "TS2322", severity: "error", message: "Type string is not assignable", context: "const value: number = 'x';" };
describe("Stage 0 gate rules", () => {
  test("both runners must succeed", () => {
    expect(aggregateExit([1, 0])).toBe(1); expect(aggregateExit([0, 1])).toBe(1); expect(aggregateExit([0, 0])).toBe(0);
  });
  test("baseline requires every discovered file and concrete test counts", () => {
    expect(() => assertInventory(inventory, discovered, actual)).not.toThrow();
    expect(() => assertInventory(inventory, discovered, actual.slice(1))).toThrow();
    expect(() => assertInventory(inventory, discovered, [{ ...actual[0], tests: 0 }, actual[1]])).toThrow();
  });
  test("removal, duplication and wrong runner cannot pass discovery", () => {
    expect(() => assertInventory(inventory, { ...discovered, domain: [] }, actual)).toThrow();
    expect(() => assertInventory(inventory, discovered, [...actual, actual[0]])).toThrow();
    expect(() => assertInventory(inventory, discovered, [{ ...actual[0], runner: "ui" }, actual[1]])).toThrow();
  });
  test("unchanged debt survives line shifts but new errors and multiplicity fail", () => {
    const baseline = makeBaseline([diagnostic], "baseline");
    expect(newDiagnostics([{ ...diagnostic, context: "  const value: number = 'x';  " }], baseline)).toHaveLength(0);
    expect(newDiagnostics([diagnostic, diagnostic], baseline)).toHaveLength(1);
    expect(newDiagnostics([{ ...diagnostic, message: "Different error" }], baseline)).toHaveLength(1);
  });
  test("unreviewed type baseline cannot pass", () => {
    expect(() => newDiagnostics([], { ...makeBaseline([], "base"), state: "pending" })).toThrow();
  });
  test("compiler diagnostics detect a concrete type defect in a disposable source", () => {
    const source = ts.createSourceFile("fixture.ts", "const value: number = 'bad';", ts.ScriptTarget.ES2022, true);
    const host = ts.createCompilerHost({ noLib: true, noEmit: true });
    host.getSourceFile = (name) => name === "fixture.ts" ? source : undefined;
    const program = ts.createProgram(["fixture.ts"], { noLib: true, noEmit: true }, host);
    expect(program.getSemanticDiagnostics().some((item) => item.code === 2322)).toBe(true);
  });
});
