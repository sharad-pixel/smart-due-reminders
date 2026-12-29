# Consumption-based monetization transformation

## Objective and approval boundary

Replace recurring platform subscriptions with free core access and a prepaid USD balance for successful billable services. Use the uploaded consumption-based monetization brief as the proposed commercial model.

Use this production project, as requested, with additive changes and a default-off server rollout. Validate each replacement before activation. No destructive live tests, balance conversion, refunds or unvalidated charges. The approved two subscriptions now cancel at paid-term end; their histories stay intact. Existing engineering Stage 0 remains BLOCKED.

## Confirmed assessment

- Workspace access currently uses subscription/trial gates in Layout, RequireSubscription and AccessContext; Team consumes plan-based feature restrictions.
- Subscription configuration, effective features and subscription synchronization contain separate plan/limit mappings.
- Live invoice_usage metering charges two credits per monthly invoice and five per term-active live contract; contract changes can invoke remetering.
- Current wallets store credits and overages, not USD. The live aggregate is 106 remaining credits and 104 pending overage credits across five wallets, not verified cash balances.
- Generic consumption locks the wallet but does not provide universal reservation/settlement or request-level deduplication. Report refreshes add their own deduplication.
- Subscription checkout and one-time credit checkout coexist. Payment crediting writes the ledger and wallet separately; the webhook purchase branch lacks an explicit paid-status check there.
- Financial member-read policies and RLS exist. invoice_usage also allows owner writes, so new financial quantities cannot trust those rows.
- One profile link maps to Katy Chanana; Stripe showed two live $49/month Solo Pro subscriptions with paid invoices. Both now stop renewing at paid-term end as approved.
- Preview/published share this backend. Mock browser requests and use local databases for tests; deployed functions/migrations affect production immediately.

The Stage 0 report contains the service inventory. Only the two explicitly approved Stripe renewal changes ran; no financial testing or balance conversion occurred.

## Stage 1: Prepare a controlled production rollout

1. Work here, without a remix. Add a server-controlled consumption-mode flag defaulting off; legacy billing remains intact until validated activation.
2. Validate financial functions in disposable local databases/provider simulators. Intercept browser writes/payments/AI/email. Do not seed synthetic customers or run destructive/concurrency tests on the shared live backend; integration guards keep refusing production.
3. Inventory jobs, backup evidence and old metering paths. Default-off code must not affect legacy billing or external services.
4. Approve service/bundle boundaries, free quotas, deposit/tax/refund rules and ASC 606 scope. Prices remain provisional pending cost validation.
5. Both Katy Chanana subscriptions now have cancel_at_period_end=true, confirmed by Stripe, and remain active through their paid terms ending January 10 and January 17, 2027 UTC. No refunds or historical invoices changed. Do not enroll that account in new billing automatically. Existing balances remain unchanged pending approved conversion.

Gate: revised rollout approved; local financial/security checks pass before additive migration; default-off deployment preserves legacy behavior. No live payment tests.

## Stage 2: Implement the financial core behind the rollout flag

- Locally validate schema/functions, then add versioned services/prices, USD wallets, purchases, events/reservations, immutable ledger, provider costs, spending policies/counters and audit through additive migrations. No seeded balances or automatic conversion.
- Use fixed-precision numeric USD values. Lock funds and budget capacity together, use unique event/payment identities and deterministic lock ordering.
- Provide narrow server-only reserve, settle, release, payment-application and adjustment functions. No client money writes or client-derived charges.
- Share one atomic verified payment application across webhook and return-page verification; support duplicate, delayed and out-of-order events.
- Reserve before execution; settle only on a verified successful deliverable/provider outcome; release failure/cancellation; reconcile unknown outcomes without duplicate provider work.
- Preserve legacy records and accounts-receivable integrations. Default all current accounts to legacy mode until approved conversion.

Gate: local financial/idempotency/failure/tenant/concurrency tests pass; default-off production reads preserve legacy behavior. No live test payment.

## Stage 3: Migrate application behavior under controlled activation

- For enabled accounts, replace subscription access gates with free authenticated core access, retaining verification, suspension, security, roles and support restrictions. Legacy accounts retain their current behavior until migrated.
- Stop invoice/contract existence charges for consumption-mode accounts while preserving their status/activity audits and business balance/lifecycle rules.
- Adapt every billable user, bulk, scheduled and agent path to the same service catalog and reserve/settle/release lifecycle.
- Explicitly prevent child-operation double charging and bound agent execution scope; display the approved maximum price before work.
- Add organization daily/monthly/service/agent budgets, service toggles, approvals and deduplicated alerts. No auto-purchase or overdraft.
- Add Consumption & Billing, USD balance/holds, service/agent trends, transaction/purchase history and statements. Retain Recouply invoices under Billing separately from customer receivables.
- Add platform-admin price/profitability/reconciliation views with historical price immutability and internal-only provider costs.
- Update Pricing, Home, signup/onboarding, navigation, FAQs, Nicolas, documentation, emails and static metadata together. Preserve consulting offerings and small-business positioning. Publish new messaging only when the matching free-access and billing behavior is validated and activated.

## Stage 4: Acceptance and economics

Use local database/provider simulations and mocked browser tests for failures/retries/concurrency/payments; production checks are read-only. Do not claim a full live-provider pass:
- New customer uses manual/core functions without subscription/card and retains access at zero wallet balance.
- Simulated verified payments fund once; unpaid/failed/replayed/cross-tenant events do not fund. Verify real provider configuration before activating purchases.
- Successful work charges exactly once; failure/cancellation charges zero; uncertain outcomes reconcile safely.
- Concurrent requests cannot overdraw funds or exceed budgets, including reservations. Test 100 requests at $0.25 with $10: at most 40 funded completions.
- Pricing changes preserve execution/historical versions; nested agents and retries do not duplicate charges.
- Manual and automated work use identical authorization and spending rules; organization admins cannot edit platform prices.
- Wallet, payments, ledger, statements and recognized usage reconcile, distinguishing deposits from revenue.
- Invoice edits/totals, settlements, archived/voided contracts, workflows, Stripe pushes and QuickBooks attribution regressions pass.
- Browser, security and regression gates pass. Record any unexecuted real-provider/authenticated integration tests honestly; offline tests alone cannot close the existing engineering Stage 0.

Validate inference/OCR/email, failure, hosting and payment costs before approving prices. The report’s 70% margin target is hypothetical.

## Stage 5: Activate the new commercial model

Dry-run conversion of paid terms, credits, grants, corrections and pending overages; obtain approval of amounts and communications. Preserve histories and both already-approved end-of-term cancellations.

Cut over per account, never charging through legacy and new models together. Preserve history. Activate “Enterprise Financial Intelligence. Zero Subscription Fees.” only when validated behavior matches it.

## Technical details

Proposed entities: services/price versions, USD wallets/purchases, events/reservations, immutable ledger/provider costs, spending policies with service/agent rules, budget counters and policy audit. These are proposals; exact names are in the assessment.

Use additive Lovable Cloud migrations with read-only financial clients, indexed RLS, immutable ledger and service-only mutations. Resolve payer server-side; keep customer Stripe/QuickBooks separate from merchant billing.

Custom throttling/fair-use limits need approval; Lovable Cloud has no standard backend limiter. Budgets do not replace abuse protection.

## Rollback

Before activation, disable the rollout flag and restore matching code without dropping financial records. After new money/events exist, stop new paid execution, preserve free access/ledger, reconcile holds/payments and use approved offsetting entries/refunds. Do not silently restore legacy subscriptions. Git and database restore cannot undo external payments/cancellations/emails; backups are not routine financial rollback.

## Pending decisions

- Revised default-off production rollout approval; no separate project required.
- Verify the approved end-of-term cancellations; retain paid access and invoice history.
- Review the USD conversion proposal; existing balances stay unchanged until approved.
- Agent service bundles and remaining AI/OCR service classifications, including ASC 606.
- Free quotas/custom throttling, provisional prices and deposit/tax/refund policies.
- Customer migration, subscription cancellation and paid-feature activation after validation; no balance conversion until separately approved.
