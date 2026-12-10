import ts from "typescript";
import { readFileSync } from "node:fs";
/** Execute a single audited source branch with only supplied synthetic dependencies. */
export function branchBody(path: string, condition: string): string {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.ES2022, true);
  let body: string | undefined;
  function visit(node: ts.Node) {
    if (body !== undefined) return;
    if (ts.isIfStatement(node) && node.expression.getText(source) === condition) body = node.thenStatement.getText(source);
    else ts.forEachChild(node, visit);
  }
  visit(source);
  if (!body) throw new Error(`Audited branch missing: ${path} (${condition})`);
  return body;
}
export function compileBranch(body: string, parameters: string[]): (...args: unknown[]) => Promise<Response> {
  const compiled = ts.transpileModule(`async function run(${parameters.join(",")}) ${body}`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText;
  return new Function(`${compiled}; return run;`)() as (...args: unknown[]) => Promise<Response>;
}
