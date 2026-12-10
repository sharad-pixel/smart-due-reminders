# Recouply.ai — Stage 0 engineering baseline

## Scope and approval

**Plan only. Explicit Stage 0 approval is required before implementation.** Source of truth: December 10, 2026 audit, particularly H12 and M7. Establish safeguards and characterize H1–H11; do not fix their business logic yet.

No production writes, shared-backend browser sign-in, test-account creation, deployments, dependency upgrades, migrations/RLS changes, Stripe/QuickBooks calls, billing, email delivery or schedule changes. Only this plan has been written. Scan refresh instructions are not scans already performed.

## 1. Recorded baseline

Git `eabd3fcf1834dd533c8e2db275608b0304b0628a`, clean before plan, matches audit; deployed parity unknown. Bun 1.4.5, Node v24.23.0 available. **Proposed authority: Bun 1.4.5 + bun.lock**: matches manifest; npm lock differs in 28 declarations; no existing packageManager declaration. bun.lockb is legacy/unvalidated. Bun lock SHA-256 `aad9cd532a8a2f8ab9af61e2a05f5a32df7dee56a560d5c6158f9518035ab9f1`.

Audit: Bun 80 tests/16 files + Vitest 23/6 = **103/22**, not rerun now. Lint 2,544 errors/109 warnings; type baseline unknown. Latest preview build OK, not fresh validation.

Read-only public catalog, December 10 approximately 03:41 UTC: 187 tables, 2,951 columns, 549 policies, 140 functions, 121 noninternal triggers, 725 indexes. Table fingerprint MD5 `7962a19004daa5b2d9461f6b22627a0e`, columns `694004b916f334781cb05979b7dc72b2`. Not a restore artifact/security clearance. Approved baseline adds sanitized grants/RLS/constraints, no rows/secrets/cron bodies. Repository: 430 legacy +22 Drizzle SQL files, latest 0021_deduplicate_ai_report_refresh_credits; reconcile deployed history read-only, never blindly combine/reapply histories.

## 2. File-level proposal — after approval

- package.json: exact manager and test:domain/test:ui/validate:stage0 scripts; no dependency changes.
- README.md/AGENTS.md: install/gate/isolation rules.
- scripts/validation/{runStage0,testInventory,lintRatchet,typeRatchet}.ts: orchestration/discovery/diagnostics.
- docs/engineering/stage0-baseline.md plus inventory/lint/type/schema JSON and characterization/isolation-rollback runbooks: sanitized evidence.
- tests/validationGate.test.ts, tests/characterization/*, tests/support/*; src/test/characterization/*.test.tsx; opt-in tests/integration/* excluded from default gate.
- Actual CI configuration, .github/workflows/stage0-validation.yml only if GitHub Actions confirmed; no production secrets. roadmap.md: approved tasks, preserve unrelated work.

After two frozen installs prove parity, retire npm/binary Bun lockfiles in approved commit; Git preserves originals. Failure blocks progress, not regeneration/upgrade. No production modules changed for testability; uncontrolled Deno imports/serve effects are blockers. Generated files/migrations untouched.

## 3. Unified validation

Clean isolated checkout, Bun 1.4.5, `bun install --frozen-lockfile`; inspect lifecycle scripts and deny production credentials/service access. Two fresh installs must preserve hashes/resolutions. Run `bun test tests`, then local pinned `vitest run --maxWorkers=2`, sequentially, without unpinned bunx downloads.

Inventory maps all 22 baseline files/103 tests plus additions to exactly one runner; exclude integration lane. Fail missing/newly skipped/duplicate/zero tests. Report both totals. Disposable injected failures in each runner must independently fail aggregation.

Lint without autofix; compare diagnostic path/rule/severity/message/context/multiplicity rather than counts/line numbers. Existing unchanged debt visible; new errors in changed files/affected graph fail; new tooling/tests zero errors; changed-hook warnings ratchet. Baseline updates reviewed only.

Capture full app/node type diagnostics including downstream errors without global strictness changes. Use supported oj/tsgo if available, otherwise installed TypeScript 5.8.3 compiler API honoring project references/options. No new dependency. Narrow strict tooling/test config; separate Edge/Deno gate awaits compatible isolated runtime. Inject lint/type regressions to prove failure, and line-only shifts to prove stable baselines. Build is separate.

## 4. H1–H11 proposed characterization tests

Separate current-behavior tests from desired-invariant reproducers; label expected defects, never silently skip them. Policies remain unresolved; mocks do not prove concurrency.

Tests: tests/characterization; UI: src/test/characterization:
- **H1 invoiceSave:** $100→$150 edit, tax/fees/partial payment, metadata; fail header/delete/insert, retry; compare products/customer invoice/account balance. Tax policy unresolved.
- **H2 stripePush:** fail creation/link/lines/balancing/finalization, lost response/concurrency; one remote invoice, correct sum/final state.
- **H3 quickbooksReceipts:** fallback→actual, first paid sync, $40+$60 partials, credit memo/correction/retry; receipt total $100/provenance independently of balance.
- **H4 convertedOwnership:** local edit then sync/reconciliation/payment; protect fields versus retained links/intentional activity; attribution unresolved.
- **H5 stripeCurrency:** USD/EUR 10000→100, JPY/KRW→10000; ISK/HUF/TWD exceptions, fees/tax/partials/round trip.
- **H6 reminderDelivery:** parallel manual/auto, death/lost response after acceptance, failed final update, transient/permanent errors; count simulated sends/history.
- **H7 inboundRecovery:** death after summary/tasks/notification, lease expiry/resume; reused AI, no duplicate tasks/messages, complete status; isolated DB leases.
- **H8 reportCompletion:** save/charge failure, lost response, same/new ID/concurrency; readable report plus ledger, refresh=1 credit, cached/scheduled=0, ASC 606 unchanged.
- **H9 ocrCompletion:** 3 pages=3 credits; retry/duplicate/lost response/debit-save failure/partial wallet/disabled overage; actual debit and import, ASC 606 unchanged.
- **H10 monthlyMeter:** 10 opening settled+5 added=15, next month=5; rollover settlement/delete/sync, wallet/overage failure/concurrency; financial outcome, immutable usage/no double debit in isolated DB.
- **H11 tenantCache:** one QueryClient A→B→signed-out→A, late response/team-support switches; payments/org/contracts/collectability never display A in B; readiness/invalidation, no RLS-bypass claim.

Include actor/reference, denial, checked-write and 23505 retry tests; M1/M9 are fixture dimensions only.

## 5. Isolation and backup verification

Preview/published share one backend: drafts/test users/SQL rollbacks are not isolation. Default tests use offline mocks, no keys/service egress/spend/email. Integration tests require verified distinct non-production identity/endpoints/credentials and fail-closed production denial. Cloud Test availability is unknown. Remix copies structure/functions, not data: verify parity and no active schedules/live secrets/integrations/delivery. Provider simulators first; separately approved Stripe test mode/QuickBooks sandbox, email sink; existing schedules untouched.

Owner verifies newest suitable UTC snapshot at **More → Database → Manage → Backups**; assistant cannot read inventory. Daily schema/data backups, roughly 14-day maximum retention, no PITR; current availability unverified.

Export: **More → Database → Manage → Settings → Export project data → Export data → Database → Export → Start export**. Email/Storage download; one/24h, 500 GiB maximum, running backend required. No pg_dump. Includes password hashes: protect export; prefer synthetic fixtures. Separately approved restore rehearsal uses a separate owned backend, reconfigured auth/keys and sign-in there. Backups UI restores same project only.

Snapshots/export exclude storage files: download separately via **More → Storage**. Export also excludes function code/secrets/provider settings; preserve source/config securely.

## 6. Rollback and risks

Stage 0: record changed-file manifest; restore only Stage 0 paths from baseline through reviewed source changes and rerun gates. Preserve unrelated work; no reset/history rewrite/publish/database restore. Git cannot undo database/provider state.

Later-phase contingency needs separate approval: export current state/download storage, record snapshot UTC/matching code/schema; **Restore to this backup** permanently restores the same database, losing later writes/reverting schema with minutes of unavailability. It cannot undo Stripe transactions/emails. Test restored compatibility; mismatches require approved new migration, not table edits. No restore authorized here.

Blockers: frozen install, deployed/CI parity, type baseline, migration bootstrap, Deno mocks, separate test environment and backup/storage evidence not verified. Stop rather than weaken gates or use production.

## 7. Security refresh instructions — not executed
After explicit scan approval on unchanged saved source: run Security quick database scan (`security.run_security_scan`), then deep scan (`security.run_deep_security_scan`). Deep runs asynchronously, usually 5–15 minutes; await completion notification, no repeated polling/restarts. Run read-only `security.dependency_scan` against bun.lock; production dependencies only, devDependencies and Deno imports need separate coverage. Read completed `security.get_scan_results`, record revision/lock hash/timestamps/freshness and findings. Audit deep evidence was absent and supply-chain stale; empty/stale results are not clearance. Present findings; no fix commands, upgrades, ignores or policy changes.

## Approval / exit
Explicit approval authorizes baseline tooling/tests/docs only. Exit: frozen installs proven; all 103 existing tests plus additions discovered; runner/lint/type gates proven; H1–H11 reproducers categorized; source/schema baseline recorded; isolation verified before integration tests; backup/scans evidenced or blockers named. Production unchanged; financial/billing/messaging/cache remediation requires later approval.
