# Stage 0 — Safe testing environment (proposal)

Nothing is created, copied or changed until you approve. The live app, its data, integrations and schedules stay untouched. Stage 0 stays blocked. The security deep scan is still running; it was not restarted.

## 1. Recommended setup — in plain terms
A separate "practice copy" of Recouply.ai: a remix of this project, renamed "Recouply.ai — Test".

```text
Live Recouply.ai  ──(no connection)──  Recouply.ai — Test
  real customers                         made-up customers only
  real Stripe / QuickBooks               Stripe test mode, QuickBooks sandbox
  real email                             all email to one test inbox
  schedules on                           schedules off
```

- Its own database and sign-in, created automatically by the remix. It copies the screens and database structure but no customer records or user accounts.
- Filled only with made-up companies, invoices, payments, contracts and reminder workflows.
- Stripe test keys and a QuickBooks sandbox (or built-in simulators if you prefer not to create accounts).
- Every outgoing email redirected to one test inbox; customer addresses use reserved test domains that cannot receive mail.
- All automatic jobs (reminders, syncs, digests, reports) switched off by default and run by hand during tests.
- A tripwire: tests refuse to start unless they detect the test copy, and stop if they ever see the live system.

## 2. Database compatibility
- The remix copies the live database structure directly, so we do not replay old change history and the two unmatched records (1794937828626, 1794940142709) cannot break it.
- After creation, compare the copy with the recorded fingerprint of live (187 tables, 549 access rules, 140 functions, 121 triggers, 725 indexes). Differences are listed before any testing.
- Live change history is never edited.

## 3. Financial workflow tests (run only in the test copy)
| Area | What we prove |
|---|---|
| Invoices | Create, edit with tax and fees, balances and totals stay correct, failed save leaves nothing half-changed |
| Payments | Recording and matching; settled invoices reach zero; account totals update |
| Stripe / QuickBooks | Sync, retry after interruption, converted invoices not overwritten, foreign currencies |
| Duplicate payments | Same payment from two paths or retries is counted once |
| Collection emails | Approved reminders sent once, failures marked, nothing sent twice |
| AI agents | Retries and failures don't lose inbound emails or double-process |
| Credits and reports | One credit per report refresh, one per OCR page, no charge on failure, retries free |
| Contracts | Archive keeps history, Void removes the assessment for good |
| Account isolation | One customer account can never see or change another's data |
| P1 security | Hostile spreadsheets on every import screen; MCP endpoint with oversized requests, wrong tokens and other accounts' tokens |

## 4. Costs (unverified estimates)
- The test copy is a normal Lovable project with usage-based Cloud costs. Workspaces get 20 Cloud credits a month included; a mostly idle test copy is expected to stay near that, rising during heavy test runs. Check under More → Usage after the first week.
- Stripe test mode and the QuickBooks sandbox are free.
- A test inbox can be a free mailbox you own.
- AI report tests use AI credits; we keep runs small.

## 5. What Lovable can do after approval
1. Write the test tripwire, synthetic data generator, email redirect and tests in this project (inactive in live).
2. In the test copy: compare structure, load made-up data, keep schedules off, run tests, report results in plain language.

## 6. What needs you
- Approving the remix (creates the new project).
- Stripe test keys and a QuickBooks sandbox account (or choose simulators).
- A test inbox address.
- Approving any later fix that touches live.

## 7. Safeguards
Separate database and sign-in; tripwire on every test; no customer data copied; schedules off; email redirected; test-only payment keys; nothing published from the test copy to live.

## 8. Effort
About 2–4 working sessions: setup and data (1), tests for the areas above (1–2), first full run and report (1).

## Checklist
| Item | Status |
|---|---|
| Testing tools and baseline (122 tests) | Done |
| Quick security scan | Done |
| Dependency triage (8 P1) | Done |
| Deep security scan | Running |
| Test copy created | Waiting for approval |
| Payment/email test accounts | Waiting for you |
| Workflow and P1 tests | Not started |
| Type baseline, backup check, live-version check | Open |
| Stage 0 | Blocked |

## Technical details
- Remix creates an independent Cloud backend with schema only; secrets keep names, not values; auth settings need review.
- Guard: tests read project ref from env and fail closed if missing or equal to `kguurazunazhhrhasahd`.
- Email: transport wrapper honoring a `TEST_EMAIL_SINK` secret present only in the test copy.
- Cron: unschedule all jobs in the copy before seeding; verify `cron.job` empty of active entries.
- Schema parity: compare against `docs/engineering/schema-baseline.json` fingerprints.
