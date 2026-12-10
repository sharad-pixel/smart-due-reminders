# Stage 0 — Security verification and closure preparation

Scope: read-only scans, dependency triage, and documentation only. Nothing is installed, upgraded, deployed, published, exported or provisioned. Stage 0 stays BLOCKED.

## Steps
1. Quick security scan (database checks), then one deep scan; no overlapping or repeated deep scans. Wait for the completion notice, then read full results.
2. Re-run the direct dependency scan on `bun.lock` and record lock hash, revision and timestamps.
3. Triage all 86 rows (2 critical, 34 high, 50 moderate): package/version, advisory ID, severity, direct vs transitive (from `package.json` and `bun.lock` dependency paths), production vs dev/build-only execution, reachability (rg for imports and the vulnerable API in `src/` and `supabase/functions/`), patched version and semver/breaking-change risk, priority P0–P3.
4. Reconcile direct results with hosted supply-chain (currently zero findings) and explain differences.
5. Write closure plans (not executed) A–D.
6. Update Stage 0 blocker checklist.

## Closure plans to document
- A. External CI type baseline: fix or review the stale revision `runStage0.ts` stamps (use `git rev-parse HEAD` at capture), pinned Bun 1.4.5 / Node 24.23.0, frozen install, gated capture, diagnostic review, separate Deno check.
- B. Isolated infrastructure: separate backend with fail-closed identity check; bootstrap from schema baseline plus a reviewed manifest that treats history rows 1794937828626 and 1794940142709 as "present, unmatched" rather than replaying or repairing them; schedules and outbound email/payments disabled; provider simulators.
- C. Backup/restore: record backup timestamp, owner-run export and storage download (separate approval), encrypted storage outside the project, never committed, restore rehearsal only into an isolated destination, deletion schedule.
- D. Published parity: compare release revision, function deployment list/versions and cron inventory read-only; differences reported, not fixed.

## Files changed (documentation only)
- `docs/engineering/stage0-security-scan.md` — scan evidence and freshness
- `docs/engineering/stage0-dependency-triage.md` — ranked 86-row triage
- `docs/engineering/stage0-closure-plans.md` — plans A–D
- `docs/engineering/stage0-baseline.md` — updated blocker checklist
- Also delivered as a report in Files.

## Risks
- Scans are read-only; deep scan takes 5–15 minutes and checks the last saved code.
- Reachability is a static judgment and is marked "needs testing" where uncertain.
- No rollback is needed beyond reverting the documentation commit.
