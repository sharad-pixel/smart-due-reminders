# Account balance verification

## Rule
Account open balances must equal the current outstanding amounts of their open invoices, including post-edit totals. Null outstanding falls back to the current amount; explicit zero and actual partial balances are preserved. Closed invoices do not contribute.

## Verified result
- Read-only database inspection: Prolim has an open 7,360 invoice with null outstanding, and an open 11,520 revision with stale 11,840 outstanding. Its two canceled invoices have zero outstanding. Current open balance is 18,880, not the stored 11,840.
- Authenticated Chromium at 927×750: Account Details and the Accounts list both show 18,880.00; list shows two open invoices. Screenshots inspected. No page errors.
- Browser blocked all write requests and service calls, except explicitly allowlisted read-only RPCs. No invoice, payment, wallet, subscription or customer records were changed.
- Both offline suites pass: 129 domain tests and 32 UI tests, 161 total. Latest preview build reports OK.
- Following explicit approval, migration `0029_align_account_balances_with_current_open_invoices.sql` updated the shared invoice-to-account calculation and added a guard against stale account-summary writes. A separate data update refreshed three mismatched open-account summaries; live verification now reports zero mismatched open accounts. Prolim stores 18,880 and two open invoices.
- Seven authenticated, read-only calls to the deployed `invoice_open_balance` passed: revision, null outstanding, partial payment, explicit zero, cancellation, archival and dispute. Prolim invoice headers were re-read and are unchanged, including both canceled invoices. No production invoice edits were used as tests.

## Changed paths
- `src/pages/Debtors.tsx`: current, account-scoped, paginated invoice headers replace stale snapshots for list/card balances, filtering, sorting, credit utilization, portfolio overview and merge-dialog inputs. Account reads refresh on navigation.
- `src/pages/DebtorDetail.tsx`: paginated invoice reads normalize outstanding through the existing current-invoice calculation. Balance, invoice summary, open count, credit-limit and expansion-advisor inputs agree.
- `src/lib/accounts/accountInvoiceBalances.ts`: shared current open-balance calculation with tests covering Prolim, partial balances, zeros, closed/archived invoices, account separation and repeated reads.

## Other consumers read during this check
These paths read stored debtor balances. Their read/format operations do not themselves reconcile a stale snapshot; the approved shared database invariant now supplies corrected account totals and protects subsequent recalculations. They were checked by reading relevant balance expressions and surrounding code, not by sending emails, running integrations or regenerating paid reports. No functions were deployed.

Frontend consumers:
- `src/components/accounts/AccountIntelligencePanel.tsx`: uses stored balance/count to decide automatic report generation.
- `src/components/accounts/AccountSummaryModal.tsx`: balance is declared in its input type; open invoice loading is separate.
- `src/components/accounts/AccountsRiskOverview.tsx`: displays balances supplied by Accounts; now receives corrected values.
- `src/components/accounts/DebtorDuplicateDetector.tsx`, `DebtorManualMerge.tsx`, `DebtorMergeDialog.tsx`: format supplied account balances; Accounts inputs are now corrected.
- `src/components/accounts/ExpansionRiskAdvisor.tsx`: sends supplied current balance; Account Details now supplies the corrected value.
- `src/components/ai/CollectionIntelligenceCard.tsx`, `CollectionIntelligenceDashboard.tsx`: filter/display stored debtor balances.
- `src/components/dashboard/DashboardAskAI.tsx`: independently queries stored balances; cached top-risk query can remain stale.
- `src/components/digest/RevenueRiskDigestCard.tsx`, `src/hooks/useDailyDigest.tsx`: display recorded digest/risk-profile snapshots, not current invoice totals. Historical results were left unchanged.
- `src/components/outreach/ScheduledOutreachPanel.tsx`: loads stored account balances alongside invoice drafts.
- `src/hooks/useCollectionIntelligence.tsx`, `usePaymentScore.tsx`: read/filter/sum stored balances.
- `src/lib/accounts/portfolioRisk.ts`: sums caller-supplied balances; Accounts supplies corrected values. Its tests were also inspected and pass in the UI suite.
- `src/lib/mcp/tools/list-debtors.ts`: independently exposes stored balances.
- `src/lib/supabase/debtors.ts`: intelligence loader reads stored balance/count.
- `src/pages/LiveContractDetail.tsx`: loads linked customer's stored balance.
- Generated client types were not modified.

Function consumers (relevant balance expressions and surrounding code read):
- `accounts-risk-briefing`, `ai-analytics`, `assess-customer-credit`, `dashboard-ai-chat`, `expansion-risk-advisor`, `generate-campaign-strategy`, `invoice-collectability-report`, `process-persona-command`, `risk-engine`: use stored debtor totals as context, exposure or account selection.
- `generate-expansion-outreach`: uses balance supplied by its caller; corrected Account Details input does not change other callers.
- `google-sheets-push-template`, `google-sheets-sync`: export stored account balances.
- `send-rep-weekly-summary`: formats/sums stored balances for newly generated notices.
- `daily-digest-runner`: reads stored debtor balances and persisted risk-profile totals; historical digests remain unchanged.
- `revenue-risk-engine`: reads debtor totals and writes separately calculated risk-profile balances; cached risk reports are not live account balances.
- `daily-recalculate-scores`, `match-payments`: write account snapshots independently; the new `enforce_current_invoice_account_totals` database trigger overrides stale values using current invoice balances without changing either workflow.
- `mcp`: generated counterpart of the source tool, also reads stored balances.
- `demo-workspace-seed`: creates example balances; left unchanged because example data is outside this request.

Database functions inspected live:
- `update_debtor_balance`: originally omitted null outstanding, retained legacy values above revised totals and skipped amount-only changes. Now uses `invoice_open_balance` and includes amount, archival and ownership changes in its no-op check. Existing invoice trigger remains in place.
- `invoice_open_balance`: new pure function matches current invoice display rules; seven authenticated read-only cases pass.
- `enforce_debtor_invoice_totals`: before any account balance/count update, derives both balances and positive open-invoice count from current same-account invoice headers; prevents independent background writers from restoring stale summaries. Trigger definition was checked live. Its write behavior was exercised by the approved summary refresh, not a destructive test.
- `account_receivables_summary`: aggregates aging/count/currencies, not monetary balances; unchanged.
- Catalog search of public function bodies referencing `current_balance` or `total_open_balance` returned only `update_debtor_balance`.

## Remaining boundary
The owner explicitly approved the shared live calculation and open-account-summary refresh. This is not a completion of Stage 0: destructive/failure integration tests still require the separate test environment. Settled invoices, payments, historical reports, permissions, settings and example data remain untouched. Cached historical reports were not regenerated; current account readers receive the corrected totals.