# Report and OCR credit audit

## Rule
User-requested AI report refreshes cost one credit per refresh, including the first manual refresh. OCR costs one credit per processed page. Display costs before applicable actions. ASC 606 assessment pricing and historical settled records remain unchanged.

## Checked places
| Place | Source check and action | Runtime evidence |
| --- | --- | --- |
| Dashboard Revenue Command Center | Removed Deep-dive analytics link to the unrelated public marketing page. | Absent in signed-in dashboard DOM. |
| AI Insights on Dashboard, Accounts, Invoices, Tasks and account detail | Shared useAIAnalytics manual refresh sends a unique refresh reference; AI-generated refreshes debit one credit. Initial reads and rule-based fallback responses do not debit. Every compact/full/error refresh button shows one credit. | Shared charging unit tests; source checked. |
| Collection Intelligence dashboard report | AI summary and account-report batch share a refresh reference, so the combined action costs one credit, not one per account. Button displays cost. Scheduled generation remains unchanged. | SQL retry/deduplication check; source checked. |
| Account Intelligence report | Manual regeneration uses the same one-credit RPC. Cached/initial reads are not charged. Score-only companion recalculation no longer incurs per-debtor charges. Manual action shows cost. | Source checked; account cost controls rendered in tablet check. |
| Revenue Risk report | Successful AI regeneration debits one credit under the authenticated caller; ordinary data reads and scheduled processing are not charged as user refreshes. Action displays cost. | Signed-in cost label verified. |
| Invoice Collectability report | Entire successful AI summary refresh costs one credit rather than per invoice. Action displays cost. | Source checked; dashboard initial onboarding hid this section in the first UI probe. |
| Portfolio risk briefing on Accounts | Successful report debits one credit; retries with the same reference do not debit again. Generate/Refresh buttons display cost. | Real AI report returned credits_charged=1; wallet 25→24; repeated same-reference request remained 24. |
| Expansion Risk Advisor | Successful AI assessment uses one-credit refresh charge; fallback analysis is not charged. Action displays cost. | Account controls rendered; source checked. |
| AI Domain Credit Assessment | Successful AI report uses the shared one-credit charge and request reference. Action displays cost. | Account control rendered at tablet width; source checked. |
| Risk Assessment scorecard | Manual AI-enhanced risk refresh uses shared one-credit charge; batch calls share a reference. Background risk processing remains unchanged. | Source checked, including usePaymentScore and risk-engine. |
| Daily Digest | Successful manual digest generation debits one credit. Scheduled reports/email remain unchanged. Both generate and refresh actions display cost. | Signed-in cost labels verified; source checked. |
| Invoice upload/recapture OCR | Existing detected page count multiplied by shared one-credit page rate. Recapture and staging notices show per-page pricing. | Source checked; existing page-rate unit tests. |
| Contract extraction and rescans, including corrected documents | Existing detected page count multiplied by shared one-credit page rate; rescan/recapture notices show per-page pricing. | Source checked, including automatic contract re-extraction and scanner callers. |
| Smart Ingestion approval and bulk approval | Existing approval queue submits actual file page count to the wallet charging endpoint, one credit per page. Existing pricing notices retained. | Source checked. |
| Payment Instructions OCR | Uploaded image is one page; PDF page count comes from pdf-lib. Successful extraction debits one credit per page. Notice displays pricing. | Source checked. |
| Revenue Library uploaded-document OCR | PDF page count comes from pdf-lib; image is one page. Successful document extraction debits one credit per page. Pasted text, CSV/TXT and reuse of already extracted contract results do not trigger OCR charges. | Real private 3-page PDF generated validated library results, credits_charged=3, and wallet decreased exactly 3. Private upload removed afterwards. |
| Compliance document indexing | Existing PDF page count already charged one credit per page. Pricing notices already present. | Source checked; no fee change. |
| ASC 606 assessment/dialog/payment | Existing assessment cost is 10 credits. No pricing or settlement modifications. | Source checked and no diff in assessment implementation. |
| Supplemental assessment Q&A | Follow-up question flow, not report regeneration or OCR. No new fee introduced. | Source checked. |
| Billing Credits & Overages | Lists AI report refresh and OCR rates; existing prepaid discount retained. | Signed-in list verified. |
| Database and wallet | New service-only report-refresh RPC validates account write access and atomically deduplicates account/request references against the existing ledger. Uses the existing prepaid-first wallet. No historical backfill. | SQL checks: one credit, one ledger row, retry deduplication, cross-account denial, all rolled back. |

## Boundaries
No existing settled payments, historical credit charges, customer settings, model selections, schedules or ASC 606 rates were changed. A real briefing and a real three-page document were checked; not every AI report was regenerated live. Screens were checked in Chromium, including 834×626 tablet width.
