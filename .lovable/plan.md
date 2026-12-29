# Consumption-based monetization transformation

## Objective and approval boundary

Replace recurring platform subscriptions with free core access and a prepaid USD balance for successful billable services. Use the uploaded consumption-based monetization brief as the proposed commercial model.

The owner requested implementation in this production-connected project instead of the remix, stating there are no paying clients. Use additive changes with a default-off, server-controlled rollout. Preserve existing billing until each replacement passes validation. Production implementation does not authorize destructive testing, balance conversion, subscription cancellation, refunds or unvalidated new charges. Existing engineering Stage 0 remains BLOCKED.

## Confirmed assessment

- Workspace access currently uses subscription/trial gates in Layout, RequireSubscription and AccessContext; Team consumes plan-based feature restrictions.
- Subscription configuration, effective features and subscription synchronization contain separate plan/limit mappings.
- Live invoice_usage metering charges two credits per monthly invoice and five per term-active live contract; contract changes can invoke remetering.
- Current wallets store credits and overages, not USD. The live aggregate is 106 remaining credits and 104 pending overage credits across five wallets, not verified cash balances.
- Generic consumption locks the wallet but does not provide universal reservation/settlement or request-level deduplication. Report refreshes add their own deduplication.
- Subscription checkout and one-time credit checkout coexist. Payment crediting writes the ledger and wallet separately; the webhook purchase branch lacks an explicit paid-status check there.
- Financial member-read policies and RLS exist. invoice_usage also allows owner writes, so new financial quantities cannot trust those rows.
- Profiles show one stored subscription link. A fresh Stripe read confirms two active live Solo Pro subscriptions at $49/month on the same customer, mapped to Katy Chanana; both latest invoices are paid. The owner approved stopping future renewals at each paid-term end, with no refund or historical invoice change.
- Preview and the published app share this backend. Source edits can be checked with mocked browser requests and disposable local database tests, but deployed functions and migrations affect production immediately.

The detailed assessment and service inventory are in the delivered Stage 0 report. No financial operation or test has run against production.

## Stage 1: Prepare a controlled production rollout

1. Work in this project; no remix or destination handoff is required. Add a server-controlled consumption-mode flag that defaults off, keeping legacy billing intact for existing accounts.
2. Validate financial functions in disposable local PostgreSQL-compatible tests and provider simulators. Browser tests intercept all writes, payments, AI work and email. Never seed synthetic customers or run destructive/concurrency tests on the shared live backend. Existing integration guards continue to refuse production.
3. Verify actual jobs and backup evidence before changing charge paths. Inventory which live functions/triggers invoke old metering. New default-off code must have no external/payment effects for legacy accounts.
4. Approve service definitions/bundles, free quotas, deposit/tax/refund rules and ASC 606 scope. Keep illustrative prices provisional pending provider-cost validation.
5. Set both Katy Chanana subscriptions to cancel at paid-term end as explicitly approved, preserve paid access/history, and verify Stripe confirms the change; do not enroll that account in new billing automatically. Existing balances remain unchanged until a customer-by-customer conversion proposal is approved.

Gate: revised production rollout approved; local financial/security checks pass before additive migration; a default-off deployment has no behavioral or billing effect on legacy accounts. Do not activate new paid execution merely because there are few customers.

## Stage 2: Implement the financial core behind the rollout flag

- Validate proposed schema/functions locally first, then add versioned services/prices, USD wallets, purchases, events, reservations, immutable ledger, provider costs, spending policies/counters and audit records through additive production migrations. No seed customer balances or automatic conversion.
- Use fixed-precision numeric USD values. Lock funds and budget capacity together, use unique event/payment identities and deterministic lock ordering.
- Provide narrow server-only reserve, settle, release, payment-application and adjustment functions. No client money writes or client-derived charges.
- Share one atomic verified payment application across webhook and return-page verification; support duplicate, delayed and out-of-order events.
- Reserve before execution; settle only on a verified successful deliverable/provider outcome; release failure/cancellation; reconcile unknown outcomes without duplicate provider work.
- Preserve legacy records and accounts-receivable integrations. Default all current accounts to legacy mode until approved conversion.

Gate: local financial invariants, payment idempotency, failed-operation release, tenant authorization and concurrent balance/budget tests pass; default-off production reads preserve legacy behavior. No live payment is generated as a test.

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

Use disposable local database/provider simulations and mocked browser tests for failure, retry, concurrency and payment cases. Run production checks read-only; do not claim these simulations are a full live-provider test pass:
- New customer uses manual/core functions without subscription/card and retains access at zero wallet balance.
- Simulated signed/verified payment events fund once; unpaid/failed/replayed/cross-tenant events do not fund. Verify real provider configuration separately before activating purchases.
- Successful work charges exactly once; failure/cancellation charges zero; uncertain outcomes reconcile safely.
- Concurrent requests cannot overdraw funds or exceed budgets, including reservations. Test 100 requests at $0.25 with $10: at most 40 funded completions.
- Pricing changes preserve execution/historical versions; nested agents and retries do not duplicate charges.
- Manual and automated work use identical authorization and spending rules; organization admins cannot edit platform prices.
- Wallet, payments, ledger, statements and recognized usage reconcile, distinguishing deposits from revenue.
- Invoice edits/totals, settlements, archived/voided contracts, workflows, Stripe pushes and QuickBooks attribution regressions pass.
- Browser, security and regression gates pass. Record any unexecuted real-provider/authenticated integration tests honestly; offline tests alone cannot close the existing engineering Stage 0.

Measure request-level inference/OCR/email costs, failed-operation overhead, attributed hosting and payment fees before approving provisional service prices. The report's 70% margin sensitivity is hypothetical, not measured margin or a chosen business target.

## Stage 5: Activate the new commercial model

Prepare a customer-by-customer dry run covering actual merchant subscriptions, paid terms, credits, grants, corrections and pending overages. Obtain explicit approval of conversion amounts, subscription handling and communications. Current permission to work in production does not authorize deleting history or canceling subscriptions.

Cut over using server-controlled account billing modes, prevent overlapping legacy renewals/new charges and preserve all old financial history. Activate “Enterprise Financial Intelligence. Zero Subscription Fees.” only when actual behavior matches it. Never enable old and new charging simultaneously for the same account. Resolve retained subscriptions and any missing validation before activating paid execution.

## Technical details

Proposed new entities: consumption_services, consumption_price_versions, consumption_wallets, consumption_purchases, consumption_events, consumption_reservations, consumption_ledger, consumption_provider_costs, consumption_spending_policies with per-service/per-agent rules, consumption_budget_usage and consumption_policy_events. These are proposals, not created schema.

Use locally validated additive Lovable Cloud migrations in this project, read-only financial client grants, RLS/indexed tenant checks, immutable ledger enforcement, service-only mutations and validation triggers for time-dependent rules. Resolve organization/effective account mapping server-side. Existing customer-connected Stripe/QuickBooks remains separate from Recouply merchant wallet payments.

Lovable Cloud has no standard backend rate-limiting primitive; custom request throttling and fair-use thresholds need explicit limits/trade-off approval. Spending limits alone are not request-abuse protection.

## Rollback

Before activation, disable the rollout flag and restore matching code without dropping financial records. After new money/events exist, stop new paid execution, preserve free access/ledger, reconcile holds/payments and use approved offsetting entries/refunds. Do not silently restore legacy subscriptions. Git and database restore cannot undo external payments/cancellations/emails; backups are not routine financial rollback.

## Pending decisions

- Revised default-off production rollout approval; no separate project required.
- Verify the approved end-of-term cancellations; retain paid access and invoice history.
- Review the USD conversion proposal; existing balances stay unchanged until approved.
- Agent service bundles and remaining AI/OCR service classifications, including ASC 606.
- Free quotas/custom throttling, provisional prices and deposit/tax/refund policies.
- Customer migration, subscription cancellation and paid-feature activation after validation; no balance conversion until separately approved.
