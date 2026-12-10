# Admin-plan display verification

## Rule
Show an administrator-managed account's assigned allowance as an admin override, not an assumed paid subscription. Recorded overages alone must not imply that current credits have run out. An override is not automatically unlimited or free; existing charges must remain visible and unchanged.

## Findings and changes
- The effective account has `admin_override=true`, underlying plan `professional`, and a 1,500-credit assigned allowance.
- The usage badge previously displayed the underlying plan name. Warning state came directly from recorded overages, even with remaining plan credits.
- Presentation now reads the effective account's verified override. It preserves the actual allowance and recorded charges, suppresses override upgrade prompts, and derives current-limit warnings from exhausted allowance plus uncovered usage.
- Wallet and Profile no longer present catalog subscription prices as the override's actual bill. Real linked payment records and customer-portal access remain unchanged.

## Checked sibling paths
| Place | Evidence | Result |
| --- | --- | --- |
| Wallet Usage & Billing Term | Read source; signed-in tablet check | Fixed override badge and false-limit warning; 79/1,500 used, 1,421 left |
| Wallet Current Plan | Read source; signed-in page | Fixed override name; no assumed catalog price or upgrade prompt |
| Usage & Activity consumption summary | Read source; signed-in tablet check | Fixed identity and term wording; no horizontal overflow |
| Profile Billing & Subscription | Read source; signed-in tablet check | Fixed override name, price and upgrade presentation; term end retained |
| TrialBanner | Read source | Already reads effective-account override and hides trial prompt |
| TrialCountdown and useSubscription | Read source, sync handler | Active account is not trialing; no trial banner displayed; underlying plan remains feature configuration |
| CreditsPanel | Read source | Plan allowance and prepaid wallet remain separate; all-term outstanding charges are not current-plan exhaustion |
| UsageReconciliationCard | Read source | Actual ledger/wallet charges; no paid-plan badge or upgrade/exhaustion assertion |
| CreditsWalletBadge | Read source | Explicitly prepaid balance and existing outstanding charges; no paid-plan identity |
| OCR activity card | Read source | Per-page recorded activity, no admin-plan identity or current-limit warning |
| UsageBillingLog | Read source | Historical usage/payment receipts remain unchanged |
| sync-subscription | Read source | Honors override before Stripe sync and returns confirmed override; unchanged |
| get-monthly-usage | Read source and actual response through signed-in UI | Uses assigned allowance and persisted invoice/service allocation; underlying plan name is configuration, now relabeled by UI |
| get-upcoming-charges | Read source | Reads actual linked charges/profile dates; UI labels override dates as term ends, not assumed renewal |
| invoice_credit_allowance | Read live function definition | Uses assigned override allowance; unchanged |
| meter_invoice_wallet_usage | Read live function definition | Uses shared allowance minus service reservations before wallet/overage; unchanged |
| consume_platform_credits | Read live function definition | Plan credits, then wallet, then uncovered overage; unchanged |

## Verification
- Both existing suites: **179 passing tests** (147 domain, 32 UI).
- Six new numeric regression cases cover admin allowances, 72/1,500 with seven recorded overages, exhausted paid allowances, wallet-covered usage, unlimited representations and zero allowance.
- Signed-in real account at 927×750: Wallet usage, Usage & Activity and Profile show admin override; no runtime errors. Usage page has no horizontal overflow.
- Preview reports build OK.
- No migration, deployment, charge correction, payment, permission or setting changes were made. Existing ledger and settled records are untouched. Normal page-load bookkeeping still occurs when visiting signed-in pages.
- Stage 0 remains blocked by its pre-existing separate testing and closure requirements. These frontend changes still need publishing to reach the live site.