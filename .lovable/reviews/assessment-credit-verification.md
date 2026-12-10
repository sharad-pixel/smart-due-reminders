# Assessment credit allocation verification — December 10, 2026

## Diagnosis

The shared service charge consumed prepaid wallet balance and accrued overage without consulting the included monthly allowance. Invoice/contract metering used that allowance independently. The wallet displayed prepaid balance only, obscuring remaining plan credits.

## Change

- Persist included service credits on each ledger charge under the existing account/month lock.
- Allocate AI/OCR charges to remaining included credits, then prepaid wallet credits, then uncovered overage.
- Subtract service reservations from later invoice/contract allocations to prevent reuse of the allowance.
- Preserve report-refresh reference deduplication and independent ASC 606 payment behavior and cost.
- Read current-term service allocations in the usage summary; show plan and prepaid balances separately, plus Plan/Wallet/Overage on activity rows.
- Distinguish accumulated outstanding overage from current-month recorded overage.
- No historical charges or payments were changed.

## Verification

Eight checks passed against the actual migration functions in a temporary PGlite PostgreSQL database. The isolation guard ran before initializing fixtures, and no external database, email, payment or AI request was made:

1. One-credit report uses included allowance without reducing prepaid balance or increasing overage.
2. Three-page OCR consumes one remaining included credit, one prepaid credit, and one uncovered overage credit.
3. Later invoice growth respects service reservations; repeated meter updates do not spend twice.
4. Repeated report refresh reference records one charge.
5. Disabled overages reject an uncovered charge and leave the ledger empty.
6. ASC 606 retains its independent ten-credit wallet charge.
7. Monthly service summary reads persisted included allocation.
8. Earlier-month activity does not reduce the current month's included allowance.

Permanent domain regression tests cover report/OCR prices and the spending order.

Signed-in tablet wallet verification used the real current-term usage summary and wallet reads, with other paid/provider/write actions blocked. Plan credits and prepaid balance were visible separately; no horizontal overflow or runtime errors occurred. The real monthly summary returned included allowance 1,500, included used 72, remaining 1,428, and seven existing recorded service overage credits. Those historic charges remain unchanged, as does the accumulated wallet overage.

## Limits

No live paid AI assessment was executed as a test. The separate Stage 0 environment remains required for full authenticated provider/failure-path testing. Earlier overage corrections await the owner's answer and an evidence review; they are not automatically forgiven or reallocated.