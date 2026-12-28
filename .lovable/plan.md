# Consumption-based monetization transformation

## Objective and approval boundary

Replace recurring platform subscriptions with free core access and a prepaid USD balance for successful billable services. Use the uploaded consumption-based monetization brief as the proposed commercial model.

This plan authorizes no production change. Approval of the next phase is for work in a confirmed, isolated test project only. Do not modify this production-connected project's billing architecture, financial data, policies, migrations, functions, jobs, integrations or public pricing until separate production approval after validation. Existing engineering Stage 0 remains BLOCKED.

## Confirmed assessment

- Workspace access currently uses subscription/trial gates in Layout, RequireSubscription and AccessContext; Team consumes plan-based feature restrictions.
- Subscription configuration, effective features and subscription synchronization contain separate plan/limit mappings.
- Live invoice_usage metering charges two credits per monthly invoice and five per term-active live contract; contract changes can invoke remetering.
- Current wallets store credits and overages, not USD. The live aggregate is 106 remaining credits and 104 pending overage credits across five wallets, not verified cash balances.
- Generic consumption locks the wallet but does not provide universal reservation/settlement or request-level deduplication. Report refreshes add their own deduplication.
- Subscription checkout and one-time credit checkout coexist. Payment crediting writes the ledger and wallet separately; the webhook purchase branch lacks an explicit paid-status check there.
- Financial member-read policies and RLS exist. invoice_usage also allows owner writes, so new financial quantities cannot trust those rows.
- Profiles show one stored subscription link; actual Stripe subscriptions remain unverified.
- A workspace remix exists with a different configured backend identity. Its runtime endpoints, provider credentials, email safeguards and schedules remain unverified.

The detailed assessment and service inventory are in the delivered Stage 0 report. No financial operation or test has run against production.

## Stage 1: Verify safe testing and settle commercial rules

1. Confirm the existing remix is the intended test destination and open its project chat. Cross-project access here is read-only.
2. Verify runtime backend/endpoint identity, schema/policy parity, no production provider secrets, no real customer data and disabled automatic jobs. Fix test-only hardcoded endpoints as necessary.
3. Configure test-only Stripe/webhooks, simulated or sandbox QuickBooks and an outbound email allowlist/test inbox. Use the existing testEnv guard before every integration test and deny production targets. Seed synthetic organizations only after safety passes.
4. Inventory actual jobs through More → Database → Manage → Jobs, and verify backup evidence separately. Do not change production jobs or create a production data clone.
5. Approve service definitions/bundles, free quotas, deposit limits, tax/refund rules and ASC 606 scope. Keep illustrative prices provisional pending measured unit costs.
6. Owner confirmed: keep existing balances unchanged until a customer-by-customer conversion proposal is reviewed and approved.

Gate: isolation and provider/email safeguards PASS, test cost approved, and necessary commercial choices recorded. No implementation starts in this production-connected project.

## Stage 2: Implement the financial core in the test project

- Add versioned services/prices, USD wallets, purchases, events, reservations, immutable financial ledger, provider cost evidence, spending policies/counters and audit records.
- Use fixed-precision numeric USD values. Lock funds and budget capacity together, use unique event/payment identities and deterministic lock ordering.
- Provide narrow server-only reserve, settle, release, payment-application and adjustment functions. No client money writes or client-derived charges.
- Share one atomic verified payment application across webhook and return-page verification; support duplicate, delayed and out-of-order events.
- Reserve before execution; settle only on a verified successful deliverable/provider outcome; release failure/cancellation; reconcile unknown outcomes without duplicate provider work.
- Preserve legacy records and accounts-receivable integrations. Default all current accounts to legacy mode until approved conversion.

Gate: financial invariants, payment idempotency, failed-operation release, tenant authorization and concurrent balance/budget tests pass.

## Stage 3: Migrate test application behavior

- Replace subscription access gates with free authenticated core access, retaining verification, suspension, security, roles and support restrictions.
- Stop invoice/contract existence charges for consumption-mode accounts while preserving their status/activity audits and business balance/lifecycle rules.
- Adapt every billable user, bulk, scheduled and agent path to the same service catalog and reserve/settle/release lifecycle.
- Explicitly prevent child-operation double charging and bound agent execution scope; display the approved maximum price before work.
- Add organization daily/monthly/service/agent budgets, service toggles, approvals and deduplicated alerts. No auto-purchase or overdraft.
- Add Consumption & Billing, USD balance/holds, service/agent trends, transaction/purchase history and statements. Retain Recouply invoices under Billing separately from customer receivables.
- Add platform-admin price/profitability/reconciliation views with historical price immutability and internal-only provider costs.
- Update Pricing, Home, signup/onboarding, navigation, FAQs, Nicolas, documentation, emails and static metadata together. Preserve consulting offerings and small-business positioning. Do not publish new messaging yet.

## Stage 4: Acceptance and economics

Test in the verified separate environment:
- New customer uses manual/core functions without subscription/card and retains access at zero wallet balance.
- Verified one-time payments fund once; unpaid/failed/replayed/cross-tenant events do not fund.
- Successful work charges exactly once; failure/cancellation charges zero; uncertain outcomes reconcile safely.
- Concurrent requests cannot overdraw funds or exceed budgets, including reservations. Test 100 requests at $0.25 with $10: at most 40 funded completions.
- Pricing changes preserve execution/historical versions; nested agents and retries do not duplicate charges.
- Manual and automated work use identical authorization and spending rules; organization admins cannot edit platform prices.
- Wallet, payments, ledger, statements and recognized usage reconcile, distinguishing deposits from revenue.
- Invoice edits/totals, settlements, archived/voided contracts, workflows, Stripe pushes and QuickBooks attribution regressions pass.
- Browser, authenticated integration, security and engineering release gates pass; offline tests alone cannot close Stage 0.

Measure request-level inference/OCR/email costs, failed-operation overhead, attributed hosting and payment fees before approving provisional service prices. The report's 70% margin sensitivity is hypothetical, not measured margin or a chosen business target.

## Stage 5: Separate production approval

Prepare a customer-by-customer dry run covering stored and actual merchant subscriptions, paid terms, existing credit provenance, grants, corrections and pending overages. Obtain explicit approval of conversion amounts, subscription handling, customer communications, job changes and deployment.

Cut over using server-controlled account billing modes, prevent overlapping legacy renewals/new charges and preserve all old financial history. Activate “Enterprise Financial Intelligence. Zero Subscription Fees.” only when actual behavior matches it. No live cancellation, data conversion or deployment is authorized by test-phase approval.

## Technical details

Proposed new entities: consumption_services, consumption_price_versions, consumption_wallets, consumption_purchases, consumption_events, consumption_reservations, consumption_ledger, consumption_provider_costs, consumption_spending_policies with per-service/per-agent rules, consumption_budget_usage and consumption_policy_events. These are proposals, not created schema.

Use additive Lovable Cloud migrations in the test project, read-only financial client grants, RLS/indexed tenant checks, immutable ledger enforcement, service-only mutations and validation triggers for time-dependent rules. Resolve organization/effective account mapping server-side. Existing customer-connected Stripe/QuickBooks remains separate from Recouply merchant wallet payments.

Lovable Cloud has no standard backend rate-limiting primitive; custom request throttling and fair-use thresholds need explicit limits/trade-off approval. Spending limits alone are not request-abuse protection.

## Rollback

Before activation, disable test rollout and restore matching code without dropping financial records. After new money/events exist, stop new paid execution, preserve free access/ledger, reconcile holds/payments and use approved offsetting entries/refunds. Do not silently restore legacy subscriptions. Git and database restore cannot undo external payments/cancellations/emails; backups are not routine financial rollback.

## Pending decisions

- Test destination and test-only setup/implementation approval.
- Review the USD conversion proposal; existing balances stay unchanged until approved.
- Agent service bundles and remaining AI/OCR service classifications, including ASC 606.
- Free quotas/custom throttling, provisional prices and deposit/tax/refund policies.
- Separate customer migration, subscription cancellation and production activation approval after all gates pass.
