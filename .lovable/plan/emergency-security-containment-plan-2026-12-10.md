# Emergency security containment plan

Nothing has been changed. Every step below waits for your approval. Stage 0 stays blocked.

## What I confirmed in the live code today
I re-read the code that is running now for the top five items:
- **Demo sign-in (worst):** anyone on the internet, signed in or not, can ask for the shared demo login and gets its password back. That account is marked as an administrator. Confirmed.
- **Checkout price:** a signed-in user can send their own Stripe price instead of a plan name, so they could subscribe at a cheaper price. Confirmed.
- **Credit purchase return link:** anyone holding a paid checkout reference can trigger the credit top-up, and nobody has to be signed in. A repeat call is normally blocked, but two calls at the same moment can both add credits. Confirmed as a timing risk.
- **Password reset:** the reset email uses whatever web address the caller sends. An attacker could request a reset for a real customer and send the reset link to their own site. If the customer clicks it, the attacker can take over the account. Confirmed.
- **Stripe keys:** any team member, not only the owner, can replace the company's Stripe keys. Confirmed.
- The other 55 items, including cross-company data access and the email sending tools, are reported by the scanner. Step 1 checks each one before it is fixed.
- **Signs of actual misuse:** not checked yet. That is step 1. I will only read logs and records; no attack-style tests.

## The ten highest risks
1. Demo login gives anyone administrator access
2. Password-reset link can be sent to an outside website, which allows account takeover
3. Subscription price chosen by the customer
4. Paid credits added twice through the return link
5. One company can read or change another company's invoices, contracts and customers (38 findings)
6. Open email tools: the system can be made to send email to any address under the Recouply.ai name (15 findings)
7. Any team member can replace Stripe keys
8. Files can be replaced or deleted across companies
9. Team roles can be escalated to owner, and blocked accounts can be deleted
10. Paid features (invoice scanning, contract analysis, ASC 606 reviews) can be used without being charged

## Step 1 – read-only checks (about 1 hour, no risk)
- Check sign-in history for the demo account and the admin actions it has taken.
- Check recent reset requests that used an outside web address.
- Check Stripe subscriptions whose price is not one of the official plan prices.
- Check credit records for one checkout that was credited more than once.
- Check function logs for calls that reached another company's data.
- Results go into a short report. No customer details are included in chat.

## Step 2 – immediate shutdown (needs your approval, can be undone in minutes)
| Turn off or restrict | What users would notice |
|---|---|
| Demo sign-in | The "Try demo" button stops working until a safe demo is built |
| Test-email tools (test-email, send-agent-test-emails, send-branded-test-email) | Admins lose the test-send buttons |
| Email replay and resend tools (replay-inbound-emails, resend-outreach-corrected) | Recouply admins only; customers don't notice |
| Removing blocked accounts and clearing the support-access log | Admin only |
Each function returns "temporarily unavailable". To undo, put the previous version back.

## Step 3 – small, targeted fixes, in this order
Each fix is its own change and gets a test proving that an outside user is refused.
1. Password reset: send links only to Recouply.ai's own web addresses.
2. Checkout: accept only plan names and look up the price on the server.
3. Credit return link: require the buyer to be signed in, check that the purchase belongs to their company, and add each purchase once, using a database guarantee.
4. Stripe keys: owner only.
5. Cross-company access, one feature group at a time (contracts, invoices and scanning, customers and reports, files, data import). Each function checks that the record belongs to the caller's company before reading or writing it.
6. Email tools: send only to the company's own customers or team, and only with send permission. Forwarding goes only to the company's own addresses.
7. Team roles: only the owner can make someone an owner.
8. Charge paid features through the existing credit charge before the work runs.

## Testing
- All 122 current tests must keep passing.
- Every fix adds tests where another company's user, a signed-out caller or the wrong role is refused, plus a test that the normal use still works.
- I check fixes against the live system only with read-only or refusal checks. Nothing is sent, charged or deleted. Full tests wait for the separate test copy.
- I deploy one feature group at a time and check the logs after each.

## Customer impact
- Demo and test-send buttons stop working.
- Everything else should work as before for real users. The main risk is that a check is too strict and blocks a team member's legitimate action. To undo, put the previous version back.

## Approval checklist
- [ ] A. Step 1 read-only misuse checks
- [ ] B. Step 2 shutdown list (approve each row or all of them)
- [ ] C. Step 3 fixes 1–4 (reset, checkout, credits, Stripe keys)
- [ ] D. Step 3 fix 5 (cross-company access), one group at a time
- [ ] E. Step 3 fixes 6–8 (email, roles, paid features)
- [ ] F. Whether we need to tell affected customers, decided after the step 1 results

## Technical details
- Auth pattern: verify the user's sign-in with getClaims, resolve the account with get_effective_account_id, check write access with can_write_as_account, and check role with has_role.
- Credits: a unique index on asc606_credit_ledger.stripe_checkout_session_id, so a repeat insert of the same purchase fails and counts as already applied.
- Reset: an allowlist of the site's web addresses, otherwise the default reset page.
- Checkout: drop the direct priceId input.
- Demo: remove is_admin and stop returning the password. Rebuild it later as a read-only sample account.
