import { ESLint } from "eslint";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import type { Diagnostic } from "./diagnostics";
export async function collectLint(root = process.cwd()): Promise<Diagnostic[]> {
  const engine = new ESLint({ cwd: root });
  const results = await engine.lintFiles(["."]);
  return results.flatMap((result) => {
    const lines = readFileSync(result.filePath, "utf8").split("\n");
    return result.messages.map((message): Diagnostic => ({
      path: relative(root, result.filePath), rule: message.ruleId ?? "parse-error",
      severity: message.severity === 2 ? "error" : "warning", message: message.message,
      context: lines[(message.line ?? 1) - 1] ?? "",
    }));
  });
}
