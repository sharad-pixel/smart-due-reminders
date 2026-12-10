import ts from "typescript";
import { relative } from "node:path";
import type { Diagnostic } from "./diagnostics";
/** Diagnostic collection only: never emits or writes build metadata. Run through approved CI. */
export function collectTypes(configs = ["tsconfig.app.json", "tsconfig.node.json", "tsconfig.stage0.json"]): Diagnostic[] {
  const diagnostics: ts.Diagnostic[] = [];
  for (const config of configs) {
    const loaded = ts.readConfigFile(config, ts.sys.readFile);
    if (loaded.error) { diagnostics.push(loaded.error); continue; }
    const parsed = ts.parseJsonConfigFileContent(loaded.config, ts.sys, process.cwd());
    diagnostics.push(...parsed.errors);
    const program = ts.createProgram(parsed.fileNames, { ...parsed.options, noEmit: true, incremental: false });
    diagnostics.push(...ts.getPreEmitDiagnostics(program));
  }
  return diagnostics.map((d) => {
    const source = d.file;
    const line = source && d.start !== undefined ? source.getLineAndCharacterOfPosition(d.start).line : 0;
    return { path: source ? relative(process.cwd(), source.fileName) : "<configuration>", rule: `TS${d.code}`,
      severity: d.category === ts.DiagnosticCategory.Warning ? "warning" : "error",
      message: ts.flattenDiagnosticMessageText(d.messageText, " "), context: source?.text.split("\n")[line] ?? "" };
  });
}
