# Switch plans from invoice allotments to credits

## What's wrong today
Plan cards and Billing describe credits (Launch 50, Starter 150, Growth 500, Professional 1,500), but the monthly meter still reads an older invoice limit from the plans table (Starter 100, Growth 300, Professional 500) and treats that number as credits. Each invoice costs 2 credits, so the meter gives a different allowance than the plan shows. The Pricing page also still says things like "pricing is based on invoice volume" and "+$2.00 per invoice".

## The rule
- Every plan includes a monthly credit allowance, the number on its plan card.
- Each invoice in the month costs **2 credits**. Invoices open on the first day of the monthly term are charged then; invoices added later in the term are charged when they arrive.
- Invoices beyond the allowance also cost **2 credits each**. They come from prepaid wallet credits first ($0.80/credit), then on-demand overage ($1.00/credit). That order stays as it is now.
- The trial includes 5 credits, the same as today.

## Pricing page changes
- Plan cards show "X credits/month (about Y invoices)" instead of an invoice limit.
- Each plan shows its **cost per credit**: Launch $0.98, Starter $0.66, Growth $0.60, Professional $0.47.
- A savings line on larger plans compares their cost per credit with Launch, for example "Save 52% per credit vs Launch" on Professional, plus a small comparison table.
- Overage wording: "Extra invoices: 2 credits each · $0.80/credit prepaid or $1.00/credit on demand".
- FAQ and hero copy no longer say "based on invoice volume" or "$X per invoice"; they explain credits instead.
- Billing and usage screens use the same per-credit and per-invoice wording.

## Technical details
- `src/lib/subscriptionConfig.ts` becomes the single source: `creditAllotment`, `CREDITS_PER_INVOICE = 2`, plus a new helper `costPerCredit(plan)` and `savingsVsBase(plan)`. `INVOICE_PRICING` stays as a deprecated alias.
- Migration: add `plans.credit_allotment` (numeric) and backfill it from the config (launch 50, starter 150, growth 500, professional 1500). Mark `plans.invoice_limit` deprecated, without dropping it. Rewrite `invoice_credit_allowance()` to read `credit_allotment`, with a fallback by plan type that matches the config. Admin overrides on `profiles.invoice_limit` are read as credits, and Live Contract boosts stay the same.
- `meter_invoice_wallet_usage` already charges `monthly_invoice_count * 2` beyond the allowance. That stays, and it is re-checked against the new allowance.
- `get-monthly-usage`: replace the hard-coded plan-limit fallbacks with credit allotments, return `cost_per_credit`, and redeploy.
- UI: `Pricing.tsx`, `Upgrade.tsx`, `Billing.tsx`/`ConsumptionTracker.tsx` copy and plan-card fields.
- Tests: allowance per plan, 2 credits per invoice inside and beyond the allowance, the cost-per-credit and savings helpers, and no double charge on a retry.
- Memory: update the credit spending-order note with the 2-credits-per-invoice term rule.

## Risks and rollback
Current-month usage is recalculated with the larger allowances, so no account is charged more than before. The migration only adds and replaces, and can be reversed with another migration that restores the old function.
