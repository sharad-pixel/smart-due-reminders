# Recouply.ai — Stage 0 baseline evidence

## Scope

Approved Stage 0 only: test tooling, reproducibility, diagnostic ratchets, characterization and engineering documentation. No changes to production financial, billing, messaging, integrations, schedules, database schema/RLS or Edge Functions. No production sign-in, test accounts, provider calls, scans or deployments. The only database actions were read-only catalog/history inspection.

Source of truth: December 10, 2026 engineering audit, especially H12/M7. Baseline revision: `eabd3fcf1834dd533c8e2db275608b0304b0628a`. The checkout was clean before planning; deployed source/function parity is not established by this revision.

## Reproducibility

Authoritative manager is now declared as **Bun 1.4.5**, lockfile **bun.lock**. Node **24.23.0** ran Vitest. No package dependency ranges or resolutions changed. Bun lock root declarations matched the original manifest; package-lock.json differed in 28 declarations. Retired npm/binary Bun lockfiles remain available in baseline Git history.

Two separate installs under /tmp, with empty inherited environment and lifecycle scripts disabled, succeeded using frozen bun.lock. Each installed 795 packages; their 884 installed package manifests matched exactly, including versions. Lock hash remained identical. See stage0-install-evidence.json. Script-disabled installs establish reproducibility for offline tests, not that every lifecycle-dependent build path is proven.

Original SHA-256:

| File | Hash |
| --- | --- |
| package.json (before manager/script metadata) | 207c925c0625289c30be14ad31c36f5d53aebacb06124f14f800bcfae9544729 |
| bun.lock (unchanged) | aad9cd532a8a2f8ab9af61e2a05f5a32df7dee56a560d5c6158f9518035ab9f1 |
| bun.lockb (retired) | 0365405bfcc1de49a70cd23a13bf97bc2c474a9c470b3e8158f214951111bd16 |
| package-lock.json (retired) | a247307586fa91f431dbbb413abc036e65594488743d533680afc5686163a399 |

## Tests and gates

Reexecuted original suites before tooling: **80 Bun tests/16 files + 23 Vitest tests/6 files = 103**, all passing. Baseline inventory preserves each original test identity and per-file counts, not just a total.

Current combined validation: **98 Bun tests/23 files + 24 Vitest tests/7 files = 122**, all passing. The 19 added tests cover gate discovery/diagnostic rules, real failing-runner fixtures, actual hook cache reuse, actual linked Stripe branch retries and selected existing report/monthly/balance helper behavior.

`bun run test:all` executes both runners sequentially with credential-scrubbed subprocesses and verifies the 103 original identities remain. New skipped/todo tests, missing/zero-test files, duplicate execution and runner mismatch fail. Runner injection uses actual failing disposable Bun/Vitest tests; a startup failure is not accepted as a successful gate proof. New explicit-any is verified against actual ESLint. Synthetic compiler test detects TS2322 without compiling the application manually.

`bun run validate:stage0` additionally runs lint/type ratchets. Lint capture: **2,545 errors / 109 warnings**; this is current measured debt, distinct from audit's 2,544. New Stage 0 tooling/tests have no lint diagnostics; no production code was modified to reduce those counts. Ratchet compares diagnostic identities/multiplicity/context, not line numbers or totals. Current comparison: zero new blocking diagnostics. Existing thousands of errors remain visible, not fixed, suppressed or certified harmless.

Full validation intentionally returns **BLOCKED / exit 2** because the full type baseline is pending approved external CI capture/review. The zero placeholders in type-baseline.json do NOT mean a clean typecheck. No manual project build/typecheck was run in the Lovable sandbox. Narrow tsconfig.stage0.json keeps strict boundaries for tooling without globally tightening the app. Edge/Deno import compatibility is a separate gap.

## Schema and history

Sanitized catalog fingerprints in schema-baseline.json: 187 public base tables, 2,951 columns, 549 policies, 140 functions, 121 noninternal triggers, 725 indexes, 622 constraints, 1 visible sequence; RLS flag and ACL fingerprints included. Restricted information_schema exposed zero grant rows, but catalog ACLs were explicit on all 187 tables. Zero visible rows did not mean no grants. Fingerprints are drift indicators, not a complete schema export or policy/security validation.

Source migration manifests: 430 legacy SQL files SHA-256 `eafb4c644e6eba0ad8a8e4478530cebf52ecbdd4bb119723f0d966641fb48464`; 22 Drizzle SQL files SHA-256 `6b9d9114204e0c9a60bd5be74890ed2c01eca46ce75b1639ea42f7db5e7cde50`, latest 0021_deduplicate_ai_report_refresh_credits.

Read-only deployed migration inspection reports **22 applied entries, two unmatched database rows** at when values 1794937828626 and 1794940142709. No unique historical revision matches every applied migration; no matching unjournaled SQL hash was found for the first unmatched row. **No history repair or migration change attempted.** Do not bootstrap an isolated clone by combining/replaying histories without a separately reviewed parity procedure.

## Characterization and outstanding blockers

See stage0-characterization.md for executed-current-behavior cases versus desired failure invariants. H2/H11 have direct source/hook defect reproductions; H5/H8/H10 coverage is limited to existing helper contracts. Full H1–H11 persistence/provider/concurrency windows remain prerequisites before their remediation, not inferred from passing helpers.

1. Full type baseline needs approved external CI capture/review; actual CI provider is unverified, so no speculative workflow added.
2. Integration tests need a verified distinct nonproduction backend; preview/published share one backend. No provisioning attempted. Migration-history mismatch complicates parity/bootstrap.
3. Backup inventory/storage completeness and any isolated restore rehearsal require owner evidence/destination and separate approval.
4. Deep/dependency scans were not started: instructions are provided, explicit scan approval remains required. Dev dependency/Deno-import coverage remains separate.
5. Published source/function parity and deployed schedule execution remain unverified; Stage 0 makes no changes to obtain them.

Stage 0 tooling is implemented, but these blockers mean it is **not yet a complete release-safety clearance**. Do not proceed to financial/billing/messaging remediation on the basis of the 122 tests alone. Follow stage0-isolation-rollback.md for safe next steps and rollback; preserve functionality and historical financial/usage records.

## Blocker checklist — updated 2026-12-10 (security triage)
| Blocker | Status |
|---|---|
| Quick security scan | Done — 0 findings |
| Deep security scan | Done — 60 critical, 88 warning; escalated |
| Dependency triage | Done — 86 rows: P0 0, P1 8, P2 42, P3 36 (`stage0-dependency-triage.md`) |
| P1 dependency fixes (xlsx; MCP SDK via mcp-js) | Open — need approval |
| Type baseline (plan A) | Open |
| Isolated infra / migration parity (plan B) | Open — needs approval |
| Backup verification (plan C) | Open — owner action |
| Published parity (plan D) | Open |

Stage 0 remains **BLOCKED**.
