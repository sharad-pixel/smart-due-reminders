# Stage 0 isolation, scans and rollback

## Offline validation

Bun 1.4.5 / bun.lock, no upgrades. Clean install:

```sh
bun install --frozen-lockfile --ignore-scripts
bun run test:all
bun run validate:stage0
```

Review dependency lifecycle scripts before any later permission to run them. Two credential-free installs with scripts disabled matched 884 installed manifests and unchanged lock SHA-256. Do not run npm install or regenerate lockfiles.

Unified child processes receive only PATH/HOME/CI/TZ and dummy localhost API settings. A fetch guard rejects unstubbed fetch. This is not OS-level network isolation: use a credential-free CI container with service egress denied (package registry/cache access only during installation). Inspect dependency lifecycle scripts; --ignore-scripts was used in verified installs. Never supply production secrets to validation.

Default gate executes both existing suites plus added offline tests sequentially (Vitest maxWorkers=2). It fails new lint/type errors, missing tests and unreviewed type baseline. test:all is tests only, not a security/type clearance. Evidence is written under a new /tmp/recouply-stage0-* directory.

## External CI prerequisites

CI provider is unverified, so no speculative workflow was added. In the actual protected CI, pin Bun 1.4.5 and Node 24.23.0, install frozen, run test:all and validate:stage0. Full-project manual typechecking is not performed in the Lovable sandbox. Capture type diagnostics in approved external CI with:

```sh
STAGE0_CI_BASELINE_REVIEW=1 bun scripts/validation/runStage0.ts --capture-types
```

Review identities and ensure new tooling is error-free before committing that capture. Then validate:stage0 can compare future full-project diagnostics; it currently returns BLOCKED/exit 2 rather than pretending type baseline is clean. Capture is not an automatic CI step. Existing global strictness remains unchanged; tsconfig.stage0.json is strict only for validation tooling. Compiler API emits nothing. Edge/Deno diagnostics are separate; a runtime being installed does not prove handler/import compatibility. No manual app build is included here; retain platform build evidence separately.

## Integration isolation — blocked

Preview/published currently share the same backend. A draft, a test user or a rolled-back SQL transaction is not isolation. Full H1–H11 provider/DB failure tests must not run there.

Verify distinct nonproduction project identity/endpoints/credentials, schema parity, no active schedules, live provider credentials or external delivery before any writes. Maintain a production-host denylist and fail closed when identity is missing/matches production. Prefer synthetic fixtures and provider simulators. Stripe test mode/QuickBooks sandbox/mail sink use needs separate authorization. Never change existing production schedules to enable tests.

A remix copies table/function structure, not data; do not assume it provides a fully configured isolated clone. Cloud Test availability is unverified. No backend provisioning, test account or auth-session was run in Stage 0.

## Backup evidence

Only owner-facing **More → Database → Manage → Backups** supplies inventory. Record suitable newest UTC snapshot and screenshot/evidence without customer data. Daily schema/data snapshots, up to roughly 14 days, no point-in-time recovery. Do not infer snapshot availability from healthy database.

Preserve current database state via **More → Database → Manage → Settings → Export project data → Export data → Database → Export → Start export**. Download email link/Storage copy; one export/24 hours, up to 500 GiB; backend must be running. No pg_dump/full dump scripts. Export includes account password hashes and is sensitive; never commit or publish it. Export excludes storage files, Edge code, secrets, auth-provider settings/keys. Daily backups also exclude storage; download separately from More → Storage.

Isolated recovery rehearsal, if separately approved, restores owner export into a separate owned backend, reconfigures auth providers/keys and tests sign-in there. Prefer synthetic fixture testing for engineering remediation. Backups UI cannot restore into a different Cloud backend.

## Rollback

Baseline source: eabd3fcf1834dd533c8e2db275608b0304b0628a. Stage 0 changes only tools/tests/docs/package-manager metadata and competing lockfile retirement. Use changed-file manifest, reviewed source restoration for those paths only, then both suites/gates. Preserve unrelated work; do not reset/rewrite history. No publish/database restore required. Git history retains retired locks. Git cannot undo database writes, provider receipts or sent emails.

Later-phase emergency restore requires separate authorization: export current state/download storage, record snapshot UTC/matching source/schema, choose Restore to this backup and confirm. Permanent in-place restore loses later data, reverts schema and interrupts database availability for minutes. It cannot undo Stripe transactions or email delivery. After restore test compatibility; any mismatch needs separately approved new migration, not hand-editing tables. No restore authorized here.

## Security refresh — instructions, not executed

After explicit scan approval on unchanged source: Security quick scan (security.run_security_scan), then deep scan (security.run_deep_security_scan). Deep takes roughly 5–15 minutes; await completion notification, no repeated polling/restarts. Run security.dependency_scan against bun.lock. It covers production dependencies, not devDependencies or Deno imports; assess those separately before clearance.

Read completed security.get_scan_results; record revision, lock hash, timestamps, freshness and findings. Audit deep result absent/supply-chain stale. Empty/stale results do not mean secure. No fix commands/upgrades/ignore/suppress/policy changes in Stage 0.
