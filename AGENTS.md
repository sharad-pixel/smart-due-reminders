# Project conventions

- Use validated domains and Logo.dev public images for account logos, with a local fallback; never scrape sites or expose private keys.
- Save manual setup profiles before calling the existing credit assessment; fill-empty sync preserves user entries without a new endpoint.

- Integration tests must call scripts/testEnv/guard.ts first; it fails closed on the live backend ref or a missing test inbox, because preview and published share one backend.
- Use Bun 1.4.5 and frozen bun.lock installs for Stage 0; validate both runners with baseline test identities and reviewed diagnostic ratchets, and keep integration execution isolated from the shared live backend because single-runner checks and preview test users are not safe release gates.
 
- Use the workspace navigation drawer below 1280px without changing other mobile detection thresholds, keep trial notices in document flow, and constrain credit-assessment columns to their available width; tablet content and footer must not overflow the page.
 
- Resolve Nicolas support answers through the shared whole-phrase matcher and current subscription/service configuration; keep popup preferences synchronized across mounted consumers so disabling automatic guidance never disables manual chat.

- Classify Revenue Library sources through server-side AI and shared evidence-quality rules, then require user review before a single bulk insert; preserve source provenance in item metadata without changing contract assessments.

- Perform contract archival and voiding through the authenticated lifecycle RPC and transactional triggers; retain an irreversible void tombstone and block assessment recreation so retries and direct writes cannot restore invalid contracts.

- Generate bounded static HTML for public marketing and article routes from the shared SEO manifest and blog configuration during the Vite build; this lets crawlers read route-specific content without changing the authenticated SPA architecture.
- Suppress only the static SEO wrapper with a synchronous head script before paint; this prevents fallback text flashing while keeping content visible without JavaScript and leaving the mounted app unaffected.
- Keep article share images as hosted 1200×630 JPEG crops of their existing hero artwork in the shared blog configuration, and use the same absolute URL in static and client metadata; this gives social crawlers the correct article image without changing the displayed artwork.

- Initialize HeyCatch statically at the client entry with capture opted out, bridge the existing banner to shared per-purpose consent, and identify only authenticated consenting users; this preserves attribution without bypassing visitor choices or duplicating automatic UI events.

- Use the shared invoice edit-lock helper to allow Recouply manual invoices to be edited independently of posting state while preserving posted contract locks; native edits must not bypass source-system warnings.

- Keep founder career copy in the shared founder configuration and render detailed engagements from that data on About; this avoids divergent role descriptions across the page.
- Reference downloaded company logos through Lovable Assets JSON pointers; this keeps media hosted and avoids third-party hotlinks.
- Inbound email processing accepts only a verified external webhook signature or the backend service credential; this supports trusted forwarding/replay without allowing user tokens or unsigned intake.
- Upload private documents under the authenticated uploader's folder; use signed preview URLs and authenticated downloads so storage policies stay enforced.
- Share invoice payment documents only through explicit invoice-document associations with same-account validation and the existing public-invoice token gate; never make the documents bucket public.
- Use the shared cron-or-user authentication helper on dual-mode automation and notification functions so scheduled fleet runs require cron/service credentials while user-triggered runs stay strictly scoped to the caller's effective account.
- Share subscription sync requests through account-and-user-keyed QueryClient entries and expose alerts through singleton providers; this prevents duplicate billing checks and realtime subscriptions across workspace widgets.
- Route confirmed Stripe email connections through the service-only atomic consolidation function after checking the Stripe customer and caller write access; this preserves associations and prevents unvalidated or cross-account matching.
- Compute aging and currency summaries in a security-invoker aggregate shared by Accounts and Dashboard, and load account contacts only for visible rows; this reduces invoice payloads while retaining existing RLS and financial formulas.
- Keep homepage business-audience selection in Home and audience copy in one shared configuration; this synchronizes hero, platform details, and offering summaries without separate state.
- Render offering-specific operating diagrams separately from hero copy; this keeps illustrative visuals distinct from live customer data and preserves shared navigation.
- Resolve effective-account presentation once through its app-level provider; this avoids repeated organization, branding, and subscription waterfalls across workspace widgets.
- Batch and deduplicate task assignee profile reads through the shared team-profile loader; this keeps team size from multiplying page-load requests.
- Enforce one active invoice workflow in the database and update assignments in place; this prevents concurrent schedulers and syncs from multiplying rows.
- Keep sync writes bounded and compare source fields before skipping writes; this reduces write amplification without losing payment or invoice detail changes.
- Wake broadcast retries on pending recipients and stop them atomically on queue drain; this retains recovery without idle polling.
- Keep marketing photography in a shared asset-pointer configuration with optimized banner/card variants and documented sources; this preserves consistent visuals without hotlinks or heavy downloads.
- Route domain-based business offering extraction and customer credit assessment through SSRF-validated server-side website fetches and Lovable AI Gateway structured outputs, persisting profile offerings on branding_settings and credit limits/assessments on debtors with fill-only-if-empty context sync.
- Run Data Center pre-import quality checkpoints through the pure rules in src/lib/dataCenter/dataQuality.ts and the optional data-center-quality-assess AI review; blocking rows are skipped by default so bad data never reaches outreach or payment matching.
- Compute Accounts portfolio risk tiers/exposure in src/lib/accounts/portfolioRisk.ts using the same score thresholds as the accounts table; the AI risk briefing reads accounts server-side under the caller's RLS rather than trusting client totals.
- Convert Stripe/QuickBooks invoices to Recouply ownership by switching integration_source and setting converted_from_source while keeping source IDs and payment links; syncs and a DB trigger skip converted invoices so source data never overwrites them.
- Keep consulting service copy (packages, process, FAQs) in src/lib/consultingServices.ts and render service pages from it; this keeps the service pages and the Services overview consistent.
- Render small-business setup from shared service data and a reusable marketing section on Pricing and Services, with the existing contact intent flow; this keeps scope, starting price and inquiries consistent.
- Render platform notices and digest chrome with the shared enterprise email template, independently of workspace color overrides; this keeps system notices consistent without changing white-label customer outreach.

- Meter calendar-month invoices in a unique account/invoice/month database ledger and record invoice/transaction activity through immutable, account-scoped triggers; settlement must not erase monthly usage, retries must not increment charges, and actor attribution must come from authenticated sessions or recorded transaction actors.
- Allocate invoice/contract and AI/OCR usage under one monthly account lock with ledger plan reservations, then partial wallet credits, then overages; views read persisted allocations to prevent duplicate spending. Preserve independent ASC 606 payment behavior.

- Charge successful user-requested AI report refreshes through the shared service-only report-credit RPC and propagate a stable refresh reference across related calls; this deduplicates retry and bulk charges while leaving cached reads, scheduled reports and ASC 606 billing independent.
- Authorize every edge function through `supabase/functions/_shared/accessGuard.ts`: confirm the caller can read/write the owning account of each requested row, keep internal/test/replay tools service-or-platform-admin only, and validate redirects with `safeRedirect`; caller-supplied IDs, recipients, prices and paths are never trusted.
- Charge paid AI/OCR work before running it; a failed charge refuses the work instead of running it free.
- Latch session expiry until sign-out completes; pointer activity, cross-tab activity and repeated SIGNED_IN notifications must not revive it, because auth events also fire on tab focus.

- Calculate edited invoice previews and saved headers through invoiceEditTotals using rounded product totals, preserved tax/fees and applied settlements; this prevents the displayed amount and outstanding balance diverging from the saved products.

- Use currentInvoiceAmounts for invoice-summary and public-invoice totals, and save amount, total_amount and outstanding on every authorized amount edit; this keeps revisions authoritative without deleting historical amounts.
- Derive Accounts list/detail open balances from current invoice headers via accountInvoiceBalances, with paginated account-scoped reads and fresh reads on navigation; stored debtor snapshots can omit null balances or retain pre-edit amounts.
- Enforce account balance/count writes through invoice_open_balance and enforce_debtor_invoice_totals; background writers must not overwrite current same-account invoice totals with stale summaries.
- Show Recouply.ai's own bills in Billing from the account's Stripe invoices returned by get-usage-billing-history, and derive the wallet's Credit activity from ledger allocations in src/lib/billing/creditActivity.ts; this keeps customer invoices and Recouply.ai bills separate and makes the statement tie to charges.
