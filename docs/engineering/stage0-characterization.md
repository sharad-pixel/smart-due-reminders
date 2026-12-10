# Stage 0 characterization register

Source: December 10, 2026 audit, revision eabd3fcf1834dd533c8e2db275608b0304b0628a. No production behavior changes. Passing current-behavior tests describe defects, not endorse them.

## Executed against current code

| Finding | Test | Result / limits |
| --- | --- | --- |
| H2 | tests/characterization/stripePush.test.ts | Actual linked-draft branch AST extracted/transpiled with synthetic dependencies: repeated linked draft and retrieve timeout both return already complete, with no finalize call. No remote Stripe call. Remaining line/finalize/concurrency windows require isolated full handler. |
| H5 | tests/characterization/stripeCurrency.test.ts | Existing balance helper retains 10000 minor units and zeroes terminal outcomes. This does NOT execute defective currency conversion in main sync. |
| H8 | tests/characterization/reportCompletion.test.ts | Real credit helper preserves operation ID, rejects charge failure, and reports nominal 1 credit on already-charged result. Does not prove readable report/ledger completion atomicity. |
| H10/M1 | tests/characterization/monthlyMeter.test.ts | Real helpers count 10+5 distinct entries despite retries and show null versus zero history behavior. Does not execute wallet/financial trigger chain. |
| H11 | src/test/characterization/tenantCache.test.tsx | Actual payments hook with one QueryClient and mocked account API retains A's cached row after B switch; no B read. No authorization bypass claim. Other hooks/late response/sign-out transitions remain untested. |

## Required failure/retry fixtures before remediation

| Finding | Scenarios / desired invariant | Blocker |
| --- | --- | --- |
| H1 | $100 outstanding edited to $150, taxed/fee/partial payment invoice, add/edit/remove rows, catalog/fee metadata, fail header/delete/insert and lost response; compare customer invoice/header/products/account balance and retry. | Full screen has broad auth/provider effects; requires isolated backend. Percentage-tax policy still unresolved. |
| H2 | Fail after create/link/each line/balancing/finalization, response lost/concurrent push; one remote invoice with correct sum/finalization. | Isolated full-handler bootstrap and provider simulator/test mode. |
| H3 | First paid sync with fallback/actual; fallback then actual arrival, $40+$60 partials, credit memo/correction/repeat; authoritative receipts total $100 independently of balance. | Full-handler/DB isolation; historical evidence-correction policy needs approval. |
| H4 | Convert/local edit then main sync/reconciliation/external payment; protected financial fields plus retained source IDs/payment links. | DB trigger parity and separate payment attribution policy. |
| H5 | USD/EUR 10000→100; JPY/KRW→10000; ISK/HUF/TWD provider invoice/payout exceptions, fees/tax/partials/import-push round trip. | Actual source-sync execution with synthetic provider/DB; never revalue existing records. |
| H6 | Parallel manual/auto workers; death/lost response after provider acceptance; failed sent-state update; permanent/transient errors; one accepted delivery and accurate history. | Durable claim/provider behavior requires isolated DB + mail sink. No customer email. |
| H7 | Death after summary/tasks/notifications/before final status; expire lease/resume; no duplicate tasks/messages or unnecessary AI regeneration. | Isolated deployed lease function/checkpoint parity. SQL text tests insufficient. |
| H8 | Generated report save/charge failure, lost response, same/new ID, concurrent related calls; readable report plus actual ledger; refresh 1 credit, cached/scheduled 0; ASC 606 unchanged. | Isolated DB/AI simulator and full completion handler. |
| H9 | Three pages=3 credits, operation retry/duplicate invoice/lost response/debit or save failure, partial/empty wallet and disabled overage; truthful charge/import completion. | Isolated DB/storage/handler; billing-failure policy unresolved. ASC 606 unchanged. |
| H10 | 10 opening settled+5 added=15; next month 5; rollover settlement/delete/sync, partial/empty wallet, disabled overage, retries/concurrency; financial action survives billing failure with immutable usage/no double debit. | Isolated trigger chain and pending-collection policy. |
| H11 | A→B→signed-out→A; late A response, team/support transitions; payments/org/contracts/collectability readiness/invalidation and no prior account rows. | Remaining hook/UI scopes need controlled mocked fixtures or verified isolated auth. |

Include synthetic actor/reference, permission denial, checked required writes and 23505 retries. M1/M9 are fixture dimensions only. No hand-rolled replacement business algorithms are used as proof of current production correctness.

## Gate proofs

Existing 103 tests are independently preserved by file/test-count inventory. New gate tests verify missing/zero/duplicate/wrong-runner discovery, multiplicity-aware diagnostic baselines, line-shift tolerance, pending-baseline refusal and a concrete TS2322 synthetic compile defect. Real disposable failing Bun and Vitest fixtures prove each failure reaches the combined gate; actual ESLint catches injected explicit-any. Fixtures/logs stay under /tmp.

Unexecuted cases above are blockers, not skips or green safety claims. Do not start financial/messaging remediation until its relevant failure lane is executed and reviewed.
