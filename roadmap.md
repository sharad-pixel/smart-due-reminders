- [x] Repair authenticated webhook forwarding and verify unsigned requests remain rejected.
- [x] Re-enable the Recouply Resend webhook; keep the duplicate direct webhook disabled.
- [x] Recover missed replies and verify AI results in the signed-in Inbound page.
- [x] Fix document upload permissions without exposing private documents.
- [x] Allow invoice wire/payment attachments and verify upload and recipient download.
- [x] Audit and repair scheduled cron jobs (outreach engine, draft catch-up, intelligence reports).
- [x] Harden and fix Inbound -> AI -> Tasks -> Task Alerts end-to-end pipeline (auth, transactional status, stale lock recovery, email delivery checks, deep-links, unified bell/sidebar badge).
- [x] Fix automated workflows (manual outreach controls, daily digest email retry, permanent bounce/validation handling in auto-send, sync-subscription auth response, broadcast & weekly rep summary auth).
- [x] Implement enterprise design system (Manrope + IBM Plex Sans/Mono typography, refined semantic tokens, unified headers/cards/badges).
- [x] Redesign marketing chrome & pages (fix nav collision, cookie/chat overlap, Home hero, ThreeWays, O2C, Resources contrast, Pricing, Solutions, About).
- [x] Polish authenticated app pages (Dashboard, Inbound AI, Tasks, Invoices, Debtors, Sidebar/Layout, MaintenanceGuard).
- [x] Verify backend flows, run unit tests, and visually inspect desktop + mobile marketing and signed-in app pages via Playwright.
- [x] Add explicitly confirmed Stripe/customer email linking, including existing same-email duplicates.
- [x] Reduce repeated alert loads and account-wide invoice payloads; verify signed-in page performance.
- [x] Fix only selected field-definition and document-read policies; verify authorized access and anonymous denial.
- [x] Rename platform offering and synchronize Small Business / Mid-Size / Enterprise content.
- [x] Slow hero rotation, add manual playback controls, and verify desktop/mobile interactions.
- [x] Make hero transitions exclusively user-controlled and add matching operating design views; verify desktop and mobile.
- [x] Add subtle offering-tab motion: sliding tab indicator, staggered panel cascade, stage-by-stage diagram entry.
- [x] Diagnose signed-in loading delays, reduce repeated account reads, and verify populated workspace pages.
- [ ] Confirm consistently fast workspace navigation after intermittent Lovable Cloud connection timeouts recover (blocked by backend availability).

- [x] Deploy background polling reductions and atomic wake-on-enqueue broadcast retry controls.
- [x] Verify workflow uniqueness after deduplication and repeated Stripe sync.
- [x] Deploy bounded Stripe/QuickBooks sync writes; verify Stripe sync twice and source-field regression tests.
- [ ] Verify live QuickBooks sync on a fresh run (blocked by expired QuickBooks connection).
- [x] Confirm bounded background log deletion advanced oldest run; preserve current instance size.
- [ ] Verify sustained resource recovery and complete historical log backlog cleanup (requires representative post-change load window; daily bounded cleanup remains scheduled).
- [x] Add relevant business photography to the homepage banner and service sections; verify desktop/mobile and preserve manual navigation.
- [x] Give all three homepage services bolder, purpose-specific background imagery and verify desktop/mobile tab navigation.
- [x] Replace people in the three service backgrounds with quote-to-cash technology workflow designs.
- [x] Layer homepage content over the workflow backgrounds on desktop, tablet and mobile.
- [x] Strengthen Revenue Intelligence branding in homepage offerings, footer and receivables marketing page without removing services.
- [x] Install stable HeyCatch for the web app, preserve analytics consent, verify initialization and short-link behavior.
- [ ] Publish HeyCatch and confirm live ingestion in a real browser (requires owner publishing and clicking “I've installed” in HeyCatch).
- [x] Apply website audit quick wins: single overage price, six-agent roster, clearer trial terms, one header CTA, founder block, crawler-visible organization/product data.
- [x] Confirm hero wording and layout with the owner: keep the "Order to Cash Operating Model" brand line and the three offering tabs.
- [ ] Collect customer proof (logos, quotes, results) for the trust dimension — owner must supply, nothing invented.
- [ ] Resolve the "SOC 2 Type II compliant" FAQ claim against the no-certification rule — owner decision.
- [ ] Build competitor comparison pages and the plan comparison table if the audit's later phases are approved.
- [x] Apply the uploaded HeyCatch SEO audit: 73 static route pages, valid metadata/canonicals, crawlable navigation, enriched articles, structured data, and fresh sitemap.
- [ ] a_sameas remains blocked: owner confirmed LinkedIn is the only company profile; do not invent additional sameAs links.
- [ ] t_soft404 and t_security_headers require hosting-level response controls not available in the classic SPA repository.
- [ ] t_sitemap_fresh includes an IndexNow publish ping, which requires a publish-time hook outside the repository.
- [x] Apply the uploaded About Recouply.ai narrative while preserving founder artwork, Adobe engagement, career timeline, and Nicolas support guidance.
- [x] Publish the AR aging report guide, real spreadsheet download, and dismissible landing-page promotion.
- [x] Align all new-user welcome emails with current branding and CC support@recouply.ai.
- [x] Deliver a high-quality Instagram-ready Recouply.ai logo: 1080x1080 brain mark on white, plus transparent mark and alternates.
- [x] Use each article’s existing hero artwork in a 1200×630 LinkedIn preview and verify article-specific sharing metadata.
- [x] Prevent static SEO text flashing before public pages load; preserve no-JavaScript content and article sharing metadata.
- [ ] First ad campaign (trial signups, US, ~$5/day): research choice, channel, creative, tracking, launch approval.
- Consulting services: package wording, durations and FAQs are drafts awaiting owner confirmation.
- [x] Refresh shared email notices and daily digest chrome with light branding; verify desktop/mobile rendering and deploy affected senders (inbox-client rendering not tested).

- [x] Add irreversible contract VOID with assessment removal and warning; NULL archived contract values while preserving history; verified signed-in desktop/mobile with isolated contracts.
- [x] Add reviewed Revenue Library ingestion from documents, pasted content and existing contract results; deploy, test quality rules and authenticated input guards, and verify real uploads/save/readback with controlled AI results on desktop/mobile.
- [x] Set user-selected Gemini 3.8 Flash as the library ingestion default; verify real content and private PDF extraction, evidenced SSP versus discounted contract totals, missing SSP preservation, reviewed saving/readback, original download and mobile layout.
- [x] Zero balances for invoices settled by any terminal outcome, recalculate all account totals, preserve genuine partial balances, and verify the linked account plus an isolated cancellation/rewrite test.
- [x] Add small-business setup starting at $999 on Pricing and Services, with compatible-tool scope and setup inquiries; verified starting-price test, contact selection and mobile layout.

- [x] Preserve calendar-month invoice usage through settlement; verified 10 opening plus 5 added remains 15, retry deduplication, 30 credits, account-scoped reads and protected audit writes; next-month eligibility covered by tests.

- [x] Show the opening invoice snapshot and subsequently added invoices under the current monthly term, with monthly activity history; verified counted invoices, settlement details and actor through the signed-in Wallet on desktop/mobile.
- [x] Improve Nicolas basic answers and follow-up pricing, remove outdated prices, and add synchronized automatic-popup controls without disabling chat; 8 tests passed, exact reported pricing question verified publicly, and popup persistence/Profile synchronization plus invoice-import answers verified signed-in and on mobile.
- [x] Improve mobile/tablet workspace navigation and reflow the account credit assessment shown on iPad; populated account verified at 390/834/1114/1440px with no horizontal overflow and footer gaps under 1px, drawer opening/closing checked, and Home/Pricing/Knowledge Base footer boundaries checked. Native iPad Safari overscroll cannot be reproduced in sandbox Chromium.
- [x] Apply included and available wallet credits before invoice/service overages; SQL verified partial balances, no double-spend on updates/upserts and disabled-overage refusal; signed-in 10-invoice check used 5 included plus 15 wallet credits, left 85 balance and zero overage, preserved settlement usage, matched history/UI and generated a discounted checkout without payment; 25 tests passed.
- [x] Remove unrelated dashboard Deep Dive link; standardize user-refreshed AI reports at one credit and OCR at one per page, display applicable costs, preserve ASC 606 pricing; verified real portfolio briefing (one credit, retry deduplicated), real private three-page PDF (three credits), account/report labels and tablet width; 29 regression tests passed. Detailed source/runtime coverage is recorded in .lovable/reviews/report-credit-audit.md; not every AI report was regenerated live.

## Engineering remediation — Stage 0
- [x] Pin Bun authority without upgrades; verify two credential-free frozen installs, preserve lock hash and retire competing lockfiles.
- [x] Unify both existing suites, preserve 103 test identities, prove runner/diagnostic failures and record offline characterization.
- [x] Capture lint ratchet, source/catalog baseline and read-only migration-history findings; document rollback, isolation and scan refresh.
- [ ] Capture/review full type baseline in approved external CI; sandbox manual project typechecks are not permitted.
- [ ] Execute remaining H1–H11 full-handler/DB failure tests; requires verified distinct backend and controlled provider/messaging environment, with unmatched migration-history records resolved separately.
- [ ] Verify backup/storage evidence and run isolated restore rehearsal if approved; owner must supply backup inventory and separate destination.
- [ ] Refresh security/dependency scans after explicit scan approval; no findings ignored or fixed in Stage 0.

## Emergency security containment (2026-12-10)
- [x] Steps A–E: misuse check, risky tools restricted, reset/checkout/credits/Stripe keys, cross-company checks, email/roles/paid features
- [ ] Signed-in regression pass in the separate test copy (waits on the test copy and test inbox)
- [ ] F. Decide on customer notification (no misuse evidence found)

- [x] Tie edited invoice previews and saved totals to products, tax, fees and existing settlements; 153 offline tests passed, including product-edit interactions. No production records changed. Combined transactional saves remain explicitly out of scope; live saved-invoice/customer-page verification waits on the isolated environment.

- [x] Show revised invoice totals only, prevent stale balances above the current total, and align amount-only saves and the customer invoice; 157 offline tests pass, and a network-isolated tablet browser shows the synthetic 11,520 revision without 11,840. Existing production records were not repaired; authenticated save/readback awaits the isolated test environment.
- [x] Tie Accounts list/detail balances to current open invoice headers; verified Prolim's 18,880 total in both signed-in tablet views, 161 offline tests and preview build OK, with all writes and paid actions blocked.
- [x] Correct the shared stored account-balance calculation and protect background summary writes; approved refresh corrected three open-account summaries, Prolim stores 18,880/two invoices, zero open-account mismatches remain, seven authenticated read-only SQL cases pass, and invoice/payment records were left unchanged.
- [x] Move credit assessment above account details and connect domain-based account logos; signed-in tablet verified with no overflow or runtime errors, real logo retrieval checked with a preview-only domain and missing-domain fallback confirmed; two domain tests pass, no financial records changed.
- [x] Repair missing account logos by refreshing the existing Logo.dev connection and resolving saved website, assessment website, then business email; Prolim’s actual logo verified signed-in without data overrides or writes, six domain tests pass and preview has no runtime errors.
- [x] Add optional website AI profile setup (existing 1-credit assessment) and manual customer profiles to New Account; both tablet creation paths pass with intercepted writes/AI, no runtime errors, and eight setup/logo tests pass. No live AI assessment or production record creation was run; Stage 0 remains blocked.
- [x] Fix AI/OCR allocation against remaining monthly plan credits before wallet/overage and show all credit sources; eight actual-function local database checks passed and signed-in tablet wallet verified without paid AI/provider test writes. Historical charges unchanged; Stage 0 remains blocked.
- [x] Apply approved correction of seven verified December AI overage credits with linked adjustment records; outstanding overage 53 → 46, remaining plan credits 1,421, December service overage zero. Eight isolated SQL checks and 141 domain tests passed; signed-in tablet wallet and seven correction entries verified. Earlier months lack reliable allowance snapshots and remain unchanged; no payment, ASC 606, schema, permission or scheduled-job changes. Stage 0 remains blocked.
- [x] Correct admin plan labels in Wallet, Usage & Activity and Profile; retain assigned allowance, separate recorded overages from current-limit warnings and suppress override upgrade prompts. Signed-in tablet shows 79/1,500 used, 1,421 left, no false warning or overflow; 179 tests pass. No stored allowances, charges or backend changes.
- [x] Add saved Card/Row task views using existing preferences; verified populated signed-in tablet/desktop switching, selection preservation and task details with writes intercepted. Three task-rule tests pass and preview build is clean.
- [x] Fix New Account primary-contact duplication and reveal new zero-balance accounts; add one-credit domain AI autofill for empty business fields only, preserving contacts and billing/CRM IDs. Signed-in tablet autofill/save/readback passed with all writes and AI simulated; 154 domain plus 35 UI tests pass. No live customer or credit charge was created.

## LinkedIn company-page publishing
- [x] Add admin drafts, article/service sources, approval, planned publishing dates, and activity history; tablet/desktop interactions passed with simulated writes/AI, live admin reads passed, anonymous requests refused, and transactional history/ordinary-user access passed in disposable local PostgreSQL. All 196 tests pass; no live AI generation or public post was sent.
- [x] Explain LinkedIn developer-app creation, super-admin verification, and Community Management business review requirements.
- [ ] Enable automated scheduled company-page posting after an approved company-page connection is available; current connection has personal-posting scope only and LinkedIn denied page access.

## Quote form protection
- [x] Removed the 31 approved December 22 duplicate test requests by verified IDs; verified zero remain in the burst and the original is preserved.
- [x] Enforced one quote request per email per hour and ten total per minute with serialized insert checks; deployed saved-request-only, once-per-request notifications. Disposable SQL and 31-request burst tests, 163 domain tests, and intercepted browser rejection passed; no real submissions or test emails sent. Real email delivery was not retested.

## Consumption-based monetization — production destination revision
- [x] Read the transformation brief and assess current access, plans, metering, payment and financial-security dependencies through source and read-only queries.
- [x] Deliver the proposed USD financial model, billable-service inventory, unit-economics sensitivity, phased roadmap and rollback/approval boundaries.
- [x] Record the initial test-only approval and the owner’s subsequent request to implement in this production project instead.
- [x] Approved default-off production rollout: applied a separate disabled USD wallet/catalog/immutable ledger with service-only atomic deposit/reserve/settle/release and organization-scoped reads. Local financial/tenant/retry/100-request tests passed; no live balances created or converted.
- [x] Added Admin → Consumption Pricing with platform-admin-only summary and provisional price proposals; real admin read and anonymous rejection checked, proposal writes simulated, desktop/tablet/phone widths verified. Independent review returned clean.
- [ ] Finish execution adapters, verified top-up checkout/webhooks, per-service/per-agent governance, customer workspace and marketing activation after service/bundle and deposit/tax/refund policies are approved; do not expose incomplete charging paths.
- [ ] Approve service/bundle/free-quota/deposit policies and legacy credit conversion after payment reconciliation (owner decisions and provider-cost evidence).
- [ ] Activate new billing only after validation and explicit resolution of existing subscriptions; existing balance conversion stays on hold and engineering Stage 0 remains BLOCKED.
- [x] Owner confirmed existing credits remain unchanged pending review and approval of a customer-by-customer conversion proposal.
- [x] Read-only merchant verification found two active live $49 Solo Pro subscriptions for Katy Chanana with paid latest invoices; retain them pending owner decision.
- [x] Set both Katy Chanana subscriptions to cancel at paid-term end; Stripe confirmed both flags true and continued active paid terms, with no refund/history changes.

- [x] Brand all signups as free with pre-purchased AI credits; free accounts keep access with no time limit.
- [x] Keep $49–$699 monthly plans as optional AI-credit bundles; invoice/live-contract tracking is free, only AI work consumes credits, and new checkout has no trial. Updated metering, usage displays, help content and admin views; 177 domain tests, 35 UI tests and isolated SQL checks passed, with signed-in pricing/signup/billing browser checks.
