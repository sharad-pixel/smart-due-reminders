# Stage 0 closure plans (prepared, not executed)

## A. External CI type baseline
1. Fix `scripts/validation/runStage0.ts` to stamp `git rev-parse HEAD` at capture instead of the stored audit revision (small tooling change; needs approval).
2. CI job: Bun 1.4.5, Node 24.23.0, `bun install --frozen-lockfile --ignore-scripts`, `bun run test:all`, then `STAGE0_CI_BASELINE_REVIEW=1 bun scripts/validation/runStage0.ts --capture-types`.
3. Review diagnostics, commit `type-baseline.json` with state `reviewed`.
4. Separate `deno check` lane for `supabase/functions/**`.
Accept: baseline non-pending with real revision; 122 tests and 103 original identities intact; `validate:stage0` exits 0 only with no new diagnostics.

## B. Isolated non-production infrastructure and migration parity
1. Owner approves a separate backend; tests fail closed if its project id is missing or equals production.
2. Bootstrap from the schema baseline (`schema-baseline.json`) via a reviewed DDL manifest — not by replaying history. Record rows `1794937828626` and `1794940142709` as "present in production, no matching file"; reproduce their effect from the live schema and seed matching history rows only in the isolated copy. Never repair production history.
3. Compare tables, columns, policies, functions, triggers, indexes, constraints, ACLs to fingerprints.
4. Disable cron, outbound email (mail sink), Stripe test mode / QuickBooks sandbox or simulators.
5. Run H1–H11 failure/retry/concurrency scenarios.
Accept: fingerprints match; zero production requests; H1–H11 executed. Rollback: delete the isolated environment.

## C. Backup verification and recovery rehearsal
1. Owner records newest backup timestamp (More → Database → Manage → Backups).
2. With separate approval, owner exports data and storage; stores encrypted outside the project with access limited to named people; never committed, never uploaded to chat; deletion date set.
3. Restore only into the isolated backend from B; verify row counts/checksums and sign-in.
Accept: timestamp recorded; export and storage counts reconciled; rehearsal passes. Never restore into production for testing.

## D. Published application, Edge Function and schedule parity
1. Read-only: compare published build revision with Git HEAD; list deployed functions and compare with `supabase/functions/*`; list cron jobs and compare with expected schedules (no duplicates).
2. `mcp` function deploys only on publish and pins `npm:@lovable.dev/mcp-js@0.20.0`; include it.
3. Report differences; any publish/redeploy requires separate approval.
Accept: exact correspondence or documented, approved differences.

## B (approved detail). Test copy setup
- Owner remixes this project as "Recouply.ai — Test" (independent database and sign-in; structure only, no records or user accounts; secret values not copied).
- In the copy: unschedule all automatic jobs, set `TEST_EMAIL_SINK`, add Stripe test and QuickBooks sandbox keys, compare structure with `schema-baseline.json`, load `scripts/testEnv/syntheticData.ts` records.
- Every integration test calls `assertIsolatedEnvironment` (`scripts/testEnv/guard.ts`) first; it refuses the live backend or a missing test inbox.
- Still to build in the copy: email transport redirect to the test inbox and workflow tests for invoices, payments, syncs, duplicates, reminders, AI retries, credits, contracts, account isolation, P1 spreadsheet and MCP cases, plus the 60 critical deep-scan cases.
