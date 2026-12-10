# Stage 0 security scan evidence — 2026-12-10

Revision at scan start: `61bcb932` (deep scan task id references this commit); docs revision `af93bfff`. `bun.lock` SHA-256 `aad9cd532a8a2f8ab9af61e2a05f5a32df7dee56a560d5c6158f9518035ab9f1`.

| Scan | Started (UTC) | Status | Result |
|---|---|---|---|
| Quick database scan | 04:44 | Complete | 0 findings |
| Deep code scan | 04:45 | Complete (04:58) | **148 findings: 60 critical, 88 warning** |
| Direct dependency scan (`bun.lock`) | 04:45 | Complete | 86 rows: 2 critical, 34 high, 50 moderate across 12 packages |
| Hosted supply chain | earlier | Complete | 0 findings (does not override direct scan) |

## Confirmed vs potential
- Confirmed: vulnerable versions are installed (see `stage0-dependency-triage.md`).
- No confirmed immediately exploitable production issue. Highest potential exposure: xlsx parsing of user-uploaded spreadsheets (prototype pollution / ReDoS in the user's own browser) and MCP SDK request handling on the internet-facing, OAuth-protected `mcp` function.
- Observed during review (not a scan finding): MCP server name is `recouply-mcp` / title `Recouply`; platform guidance expects the project's display name. Cosmetic, left unchanged.

## Deep scan — escalated for separate approval
The deep scan reports **confirmed production exposure**: 60 critical findings (38 access control across accounts, 15 abusable endpoints that send email or act without proper checks, 6 billing/payment, 1 unsafe input). They are mostly Edge Functions that trust caller-supplied IDs, recipients or prices. Highest business impact first: admin demo sign-in available to anyone; checkout price chosen by caller; credit duplication via return link; password-reset redirect chosen by caller; cross-account read/write of invoices, contracts and debtor data; open email-sending endpoints. None were fixed (Stage 0 is documentation only).

Critical findings:
- Email forwarding reads ignore row ownership | supabase/functions/forward-inbound-email/index.ts
- Anyone can send fake task-mention emails | supabase/functions/send-mention-notification/index.ts
- Password reset token is sent to a caller-chosen redirect | supabase/functions/send-password-reset/index.ts
- Caller-chosen storage paths can overwrite other users’ files | supabase/functions/moderated-image-upload/index.ts
- OCR can charge credits to a selected account | supabase/functions/ocr-invoice-upload/index.ts
- Any signed-in user can modify another account's invoice schedule | supabase/functions/ocr-invoice-upload/index.ts
- Any signed-in user can email arbitrary recipients | supabase/functions/send-branded-test-email/index.ts
- OAuth callback can overwrite another user's Drive connection | supabase/functions/google-drive-callback/index.ts
- Any signed-in user can verify another user's email address | supabase/functions/send-verification-email/index.ts
- Anyone can send fake task mentions to users | supabase/functions/send-mention-notification/index.ts
- Any signed-in user can send referral emails to anyone | supabase/functions/send-referral-invite/index.ts
- Users can send arbitrary messages through the app’s Resend key | supabase/functions/test-email/index.ts
- Anyone can delete accounts marked as blocked | supabase/functions/check-blocked-user/index.ts
- Any signed-in user can overwrite another user's image | supabase/functions/moderated-image-upload/index.ts
- Any signed-in user can create invoices on another account | supabase/functions/ocr-invoice-upload/index.ts
- Anyone can erase your support-access records | public.cleanup_support_access_log()
- Any signed-in user can choose the subscription price | create-checkout
- Any signed-in user can scan invoices for free | ocr-invoice-upload
- Signed-in user can read another account’s invoices | supabase/functions/contract-reconcile/index.ts
- Any signed-in user can approve contract imports | supabase/functions/live-contract-approve/index.ts
- An account admin can promote a member to owner | supabase/functions/manage-team/index.ts
- Signed-in users can extract another account's contract | supabase/functions/live-contract-extract/index.ts
- Debtor contact lookup is not owner-bound | supabase/functions/send-ar-introduction/index.ts
- Any signed-in user can analyze contracts for free | live-contract-extract
- AR introductions can target another account's contacts | supabase/functions/send-ar-introduction/index.ts
- Any signed-in user can read another user's contract details | supabase/functions/nicolas-line-review/index.ts
- Any signed-in user can send custom outreach to anyone | supabase/functions/send-ai-draft/index.ts
- Any signed-in user can delete another company's contract file | supabase/functions/live-contract-replace-file/index.ts
- Anyone can duplicate paid credits through a return link | verify-asc606-purchase
- Any signed-in user can replay all customers' emails | supabase/functions/replay-inbound-emails/index.ts
- Anyone can resend other users' customer emails | supabase/functions/resend-outreach-corrected/index.ts
- Signed-in caller can delete other users’ dismissed alerts | supabase/functions/cleanup-dismissed-alerts/index.ts
- A scanned-file row can select another user’s Drive connection | supabase/functions/extract-invoice-pdf/index.ts
- Signed-in users can read other accounts' debtor data | supabase/functions/send-account-summary/index.ts
- Document analysis updates any supplied document ID | supabase/functions/analyze-document/index.ts
- Any signed-in user can delete another company's contract file | supabase/functions/live-contract-actions/index.ts
- Any signed-in user can email other teams' task details | supabase/functions/send-task-assignment/index.ts
- Any workspace admin can get paid contract reviews without paying | asc606-run-assessment
- Any signed-in user can restart another user's extraction | supabase/functions/live-contract-extract/index.ts
- Public test-email endpoint accepts any recipient | supabase/functions/send-agent-test-emails/index.ts
- Any signed-in user can change another company's contract metrics | supabase/functions/contract-metrics-recompute/index.ts
- Any signed-in user can send arbitrary emails | supabase/functions/send-email/index.ts
- Any signed-in user can forward emails to any address | supabase/functions/forward-inbound-email/index.ts
- Any signed-in user can forward emails to any address | supabase/functions/forward-inbound-email/index.ts
- Anyone can look up another user's profile | public.get_safe_team_profile(uuid)
- Any signed-in user can change other customers' risk scores | supabase/functions/calculate-collection-intelligence/index.ts
- Caller can send outreach to another account's contacts | supabase/functions/send-account-summary/index.ts
- Any signed-in user can reject another account's contract | supabase/functions/live-contract-approve/index.ts
- Anyone signed in can edit another account's contract data | supabase/functions/live-contract-approve/index.ts
- Any signed-in user can approve another account's contract | supabase/functions/live-contract-approve/index.ts
- Any team member can replace Stripe credentials | supabase/functions/save-stripe-credentials/index.ts
- Anyone can resend customers' collection emails | supabase/functions/resend-outreach-corrected/index.ts
- Any signed-in user can alter another user's upload rows | supabase/functions/data-center-process-upload/index.ts
- Signed-in user can overwrite another upload’s status | supabase/functions/data-center-process-upload/index.ts
- Authenticated user can overwrite another user's workflow step | supabase/functions/generate-workflow-content/index.ts
- Any signed-in user can send team invites to anyone | supabase/functions/send-team-invite/index.ts
- Anyone can obtain an administrator demo sign-in | supabase/functions/demo-login-provision/index.ts
- Stripe push reads another user's invoice by ID | supabase/functions/push-invoice-to-stripe/index.ts
- Any workspace admin can get paid contract reviews without paying | asc606-run-assessment
- Any signed-in user can send collection emails to anyone | supabase/functions/send-collection-email/index.ts

88 warnings (log redaction, permission-check helper functions callable by anyone, signed links after access removal, redirects) are retained in the Security view.
