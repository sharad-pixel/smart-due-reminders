# Stage 0 security scan evidence — 2026-12-10

Revision at scan start: `61bcb932` (deep scan task id references this commit); docs revision `af93bfff`. `bun.lock` SHA-256 `aad9cd532a8a2f8ab9af61e2a05f5a32df7dee56a560d5c6158f9518035ab9f1`.

| Scan | Started (UTC) | Status | Result |
|---|---|---|---|
| Quick database scan | 04:44 | Complete | 0 findings |
| Deep code scan | 04:45 | **Running** at time of writing; not restarted | Pending — must be recorded before closure |
| Direct dependency scan (`bun.lock`) | 04:45 | Complete | 86 rows: 2 critical, 34 high, 50 moderate across 12 packages |
| Hosted supply chain | earlier | Complete | 0 findings (does not override direct scan) |

## Confirmed vs potential
- Confirmed: vulnerable versions are installed (see `stage0-dependency-triage.md`).
- No confirmed immediately exploitable production issue. Highest potential exposure: xlsx parsing of user-uploaded spreadsheets (prototype pollution / ReDoS in the user's own browser) and MCP SDK request handling on the internet-facing, OAuth-protected `mcp` function.
- Observed during review (not a scan finding): MCP server name is `recouply-mcp` / title `Recouply`; platform guidance expects the project's display name. Cosmetic, left unchanged.

## Remaining
Record deep-scan completion time, findings and severities here when it finishes.
