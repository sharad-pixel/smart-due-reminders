import { createHash } from "node:crypto";

export interface Diagnostic {
  path: string;
  rule: string;
  severity: "error" | "warning";
  message: string;
  context: string;
}
export interface DiagnosticBaseline {
  version: 1;
  state: "captured" | "pending";
  sourceRevision: string;
  counts: Record<string, number>;
  errors: number;
  warnings: number;
}
export function diagnosticKey(d: Diagnostic): string {
  return createHash("sha256").update(JSON.stringify([
    d.path.replaceAll("\\", "/"), d.rule, d.severity,
    d.message.replace(/\s+/g, " ").trim(), d.context.replace(/\s+/g, " ").trim(),
  ])).digest("hex");
}
export function diagnosticCounts(items: readonly Diagnostic[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const key = diagnosticKey(item);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}
export function newDiagnostics(items: readonly Diagnostic[], baseline: DiagnosticBaseline): Diagnostic[] {
  if (baseline.state !== "captured") throw new Error("Diagnostic baseline requires reviewed capture");
  const remaining = { ...baseline.counts };
  return items.filter((item) => {
    const key = diagnosticKey(item);
    if ((remaining[key] ?? 0) > 0) { remaining[key] -= 1; return false; }
    return true;
  });
}
export function makeBaseline(items: readonly Diagnostic[], revision: string): DiagnosticBaseline {
  return { version: 1, state: "captured", sourceRevision: revision, counts: diagnosticCounts(items),
    errors: items.filter((item) => item.severity === "error").length,
    warnings: items.filter((item) => item.severity === "warning").length };
}
