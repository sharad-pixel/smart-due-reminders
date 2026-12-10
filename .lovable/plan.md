# Stage 0 — Security assessment completion and remediation readiness

Documentation only. No package, code, database, auth, integration, schedule or publish changes. No new deep scan. Stage 0 stays BLOCKED.

## Current evidence
- Deep scan started 04:45 UTC is still running; it will not be restarted. Its results are added when its notice arrives.
- Quick database scan: zero findings.
- Dependency scan: 86 rows (2 critical, 34 high, 50 moderate) across 12 packages.
- `@lovable.dev/mcp-js` 0.20.0 is used in production: `vite.config.ts` builds the app's MCP server (an Edge Function) from six read tools in `src/lib/mcp/tools` (contracts, debtors, tasks, open invoices). The endpoint is reachable from the internet.
- xlsx is used in user file upload/import (Data Center, AR upload) and exports; DOMPurify is used in admin email screens.

## Steps
1. Record deep-scan status and, once it finishes, timestamp, revision, findings, and confirmed vs potential issues.
2. mcp-js analysis: group its 48 rows by transitive package (cross-spawn, proxy-addr, MCP SDK, hono/@hono/node-server, fast-uri, ip-address, qs, body-parser, zod). Check which run inside the Deno Edge Function runtime: Windows-only cross-spawn issues and Express/Node-server issues are likely unreachable; MCP SDK body-size and session issues may be reachable. Read the generated `supabase/functions/mcp/index.ts` and the installed SDK to confirm. Patched versions come from the scan output; upgrade compatibility risk is noted against the SDK's Lovable plugin.
3. Other packages: Supabase client and AI Gateway `ws` (server-only, low exposure in the browser); DOMPurify (admin-only sanitization paths); React Router open-redirect and ReDoS issues (check for `redirect`/`returnTo` handling); xlsx prototype pollution and ReDoS on untrusted uploaded files (likely highest real exposure, no npm fix: SheetJS CDN build); Tiptap/ProseMirror paste XSS; jsPDF/DOMPurify; Recharts lodash `_.template` (unused); react-diff-viewer js-yaml; Zod oversized collections.
4. Ranked matrix (P0–P3) with fields: package/version, advisory, severity, production vs dev, reachability and evidence, patched version, breaking-change risk, priority, fix-before-Stage-0-closure yes/no. Any confirmed, immediately exploitable production issue is flagged for separate approval, not fixed.
5. Write or finalize the four docs with closure plans A–D and the blocker checklist.
6. Executive summary: confirmed exposure, urgent items, scheduled-maintenance items, remaining blockers, safe next actions, approval-required actions, and a recommended next implementation prompt (likely "approve targeted xlsx/mcp-js dependency remediation in an isolated branch").

## Files
- `docs/engineering/stage0-security-scan.md`
- `docs/engineering/stage0-dependency-triage.md`
- `docs/engineering/stage0-closure-plans.md`
- `docs/engineering/stage0-baseline.md`
- Summary report in Files.

## Risks
Reachability is static analysis; uncertain items are marked "needs testing". Rollback means reverting the documentation commit.
