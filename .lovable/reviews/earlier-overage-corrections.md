# Approved earlier AI/OCR overage review — December 10, 2026

## Rule and scope

Unused included plan credits must cover AI/OCR usage before prepaid wallet credits and overages. The owner approved correcting only verified incorrect earlier overages, preserving history. No other billing behavior was changed in this request.

## Evidence and applied correction

- Seven December charges: six Collection Intelligence refreshes and one AI report refresh, each one credit.
- December recorded allowance: 1,500; counted invoice allocation: 72; no contract allocation. Sufficient unused allowance remains after reserving all seven service credits.
- All seven were unbilled, without December overage payment/invoice records or existing linked adjustments. No billed OCR event matched them.
- One atomic operation added seven zero-delta adjustments, each referencing its original charge: included credits +1, overage credits -1. Original ledger rows were untouched.
- Wallet pending overage decreased from 53 to 46. Prepaid balance stayed zero and lifetime consumption stayed 150. December service usage remains seven credits, now all covered by plan credits with zero December service overage.
- Signed-in Wallet reads 79 of 1,500 credits used and 1,421 remaining; seven linked corrections are present. No horizontal overflow at 927×750.
- Older months have no reliable stored allowance snapshots. Their gross historical charges cannot establish what remains owed, especially with existing payments/refunds. Those records and ASC 606 charges were left unchanged. No refund or external payment was initiated.

## Checked sibling paths

The following code was read in this request; provider flows were not executed:

| Place | Result for allocation/correction rule |
| --- | --- |
| Live `consume_platform_credits` | Allocates included, prepaid, then overage under account/month lock; ASC 606 explicitly excluded from plan allocation. |
| Live `invoice_credit_allowance`, `meter_invoice_wallet_usage` | Resolves allowance; subtracts service reservations before invoice/contract allocation. Adjustment reservations are included. |
| Live `charge_ai_report_refresh` and shared `reportCredits` | Delegates to shared allocator and deduplicates refresh references. |
| Customer credit assessment | Uses shared report charge helper. |
| Invoice OCR, Live Contract extraction, Revenue Library ingestion, ingestion usage reporting, payment-instructions OCR | All delegate to shared `consume_platform_credits`; no separate overage allocator found in these entry points. |
| Live `monthly_platform_service_usage` and `get-monthly-usage` | Zero-delta adjustments do not increase usage; included and negative overage adjustments flow into monthly totals. Verified with actual signed-in readback. |
| Wallet `CreditsPanel` and Billing | Read corrected wallet, monthly summary and ledger notes; verified in browser. |
| `usePayOverage` | Uses shared outstanding-wallet settlement flow, not a new credit allocation. No checkout run. |
| Monthly overage invoicer | Reads pending wallet overage, so a future run sees the corrected 46. Not run or modified. |
| Subscription-expiry usage handler | Reads persisted invoice allocations; no independent AI/OCR credit charge. Not run or modified. |

## Verification

- Exact correction statement rehearsed in temporary local PGlite after the isolation tripwire: success and retry, insufficient plan, already invoiced, missing charge, existing correction, insufficient pending overage, changed plan, wrong term. Eight checks passed.
- Successful rehearsal verifies original charges unchanged, lifetime usage unchanged, no duplicate correction, plan reservations seven, and net service overage zero.
- 141 permanent domain tests passed, including the December seven-credit allocation regression.
- Backend write result returned seven corrected charges; subsequent read returned seven distinct original references, zero usage delta and seven reversed overage credits.
- No schemas, permissions, payment providers, schedules or example-account records changed. Stage 0 remains blocked independently.