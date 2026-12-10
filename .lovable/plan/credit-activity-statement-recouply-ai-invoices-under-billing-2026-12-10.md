# Credit activity statement + Recouply.ai invoices under Billing

## My recommendation
Keep two clearly separate things:
1. **Wallet → Invoices tab = "Credit activity"**: a line-by-line statement of what used credits this term and how each charge was calculated. This is about the customer's invoices being counted, not money owed.
2. **Billing → "Recouply.ai invoices"**: the actual bills Recouply.ai sends the user (subscription, overages, prepaid credit purchases), with PDF download and payment status.

Mixing them confuses "your customers' invoices" with "your bill from us", so the tab in the wallet gets renamed to avoid the word "Invoices".

## 1. Credit activity (wallet)
- Rename the tab to **Credit activity**.
- Term summary strip: plan credits included, used, remaining; prepaid wallet used; overage credits; estimated overage cost.
- One row per charge: date, what it was (invoice counted this term, live contract, AI report, OCR page, assessment), reference (invoice number / contract / report), status this term (Open / Settled), credits, and how they were paid (Plan / Wallet / Overage).
- Expandable "How this was calculated" per row, e.g. "Invoice INV-1042 open at term start · 2 credits · paid from plan credits (1,421 left after)".
- Corrections shown as linked entries under the original charge (keeps the audit trail).
- Filters: term (month), type, Open/Settled, paid-from; 15 rows per page; CSV export of the term.

## 2. Recouply.ai invoices (Billing)
- Billing's existing **Invoices** tab becomes **Recouply.ai invoices**: invoice number, date, period, amount, status (Paid / Open / Past due), Download PDF, Pay now for open ones.
- Each invoice expands to its line items: plan fee, seats, overage credits × rate, prepaid credit purchases, discounts/tax.
- Link from each overage line back to the matching Credit activity term so the numbers tie out.
- Admin-override accounts with no bills see a clear empty state.

## Technical details
- Credit activity reads the existing ledger rows (included/wallet/overage allocations, `reference_id` corrections) plus invoice and live-contract term entries through one read-only, account-scoped server function; no new charging logic.
- Recouply.ai invoices reuse the Stripe invoice list already fetched in `get-usage-billing-history` (add hosted PDF/pay URLs and line items), scoped to the caller's account via the shared access guard.
- No schema change expected; tests: term summary totals equal the sum of rows, and overage lines on an invoice equal the term's overage credits × rate.

## Optional ideas
- Monthly emailed statement combining both.
- Low-credit alert threshold.
