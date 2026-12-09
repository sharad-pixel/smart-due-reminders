import BlogPostLayout from "@/components/blog/BlogPostLayout";
import { getBlogPostBySlug } from "@/lib/blogConfig";
import { Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import agingTemplate from "@/assets/downloads/recouply-ar-aging-template.xlsx.asset.json";

const AccountsReceivableAgingTemplate = () => {
  const post = getBlogPostBySlug("accounts-receivable-aging-report-template");
  if (!post) return <Navigate to="/blog" replace />;

  return (
    <BlogPostLayout post={post}>
      <div className="not-prose mb-10 rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-8">
        <h2 className="mt-0 border-0 pb-0 text-2xl">Download the free AR aging report template</h2>
        <p className="text-muted-foreground">
          Use the Excel workbook with 200 invoice rows, automatic days-past-due and aging formulas, editable bucket thresholds, customer fields, and a portfolio summary. No email required.
        </p>
        <Button asChild size="lg">
          <a href={agingTemplate.url} download="recouply-ar-aging-template.xlsx">
            <Download className="mr-2 h-5 w-5" />
            Download the Excel template
          </a>
        </Button>
      </div>

      <h2>Key takeaways</h2>
      <ul>
        <li>An AR aging report groups unpaid invoices into buckets such as current, 1–30, 31–60, 61–90, and 90+ days past due so you know who to follow up with and how urgently.</li>
        <li>Build one by exporting open invoices, calculating days past due with <code>=MAX(0, TODAY()-due_date)</code>, and assigning balances to bucket columns with IF formulas.</li>
        <li>Use each invoice's actual due date. The due-date calculation already accounts for Net 15, Net 30, or Net 60 terms; custom bucket thresholds should reflect your review cadence.</li>
        <li>QuickBooks Online includes A/R Aging Summary and A/R Aging Detail reports, both customizable by report date and aging intervals.</li>
        <li>A useful review ends with follow-up completed, exceptions assigned, and promise-to-pay dates recorded—not merely a refreshed report.</li>
      </ul>

      <h2>What is an accounts receivable aging report and what does it show?</h2>
      <p>
        An accounts receivable aging report lists every unpaid customer invoice, grouped by how long it has been outstanding. Each row normally shows the customer, invoice number, invoice date, due date, and balance. Columns split the total into aging buckets such as current, 1–30, 31–60, 61–90, and 90+ days past due.
      </p>
      <p>
        The buckets show which customers are moving beyond agreed payment terms and how much cash sits at each stage. A growing 61–90 balance can indicate that earlier follow-up did not resolve the issue, that an invoice is disputed, or that the customer needs a different payment arrangement. The report identifies where to investigate; it does not explain the cause by itself.
      </p>

      <h3>How aging reports connect to DSO and write-offs</h3>
      <p>
        Days sales outstanding measures how long receivables take to convert into cash, while the aging report shows which invoices contribute to that delay. Older balances may require escalation, a payment plan, or review under your accounting policy. Do not treat an age threshold alone as an automatic write-off decision: credits, disputes, partial payments, and customer commitments still matter.
      </p>

      <h2>How do you build an AR aging report from scratch in a spreadsheet?</h2>
      <h3>Step 1: Export your open invoices</h3>
      <p>
        Pull every unpaid invoice from QuickBooks or Stripe into a spreadsheet. Keep one row per invoice with Customer, Due date, Invoice number, Invoice date, Payment terms, and Amount due. Filter out paid and voided invoices so the total matches your real outstanding balance. The downloadable workbook uses this order so its formulas match the examples below.
      </p>

      <h3>Step 2: Calculate days past due</h3>
      <p>
        Add a column called Days Past Due. If B2 contains the due date, enter:
      </p>
      <p><code>=MAX(0, TODAY()-B2)</code></p>
      <p>
        This returns 0 for invoices that are not yet due and the number of overdue days for everything else. In the template, the formula returns a blank until you enter a due date, which prevents empty rows appearing current. Freeze the header row so the fields remain visible as you scroll.
      </p>

      <h3>Step 3: Assign invoices to aging buckets with formulas</h3>
      <p>
        Create bucket columns using IF logic. With Days Past Due in column G and Amount due in column F, the Current bucket is:
      </p>
      <p><code>=IF(G2&lt;=0, F2, 0)</code></p>
      <p>The 1–30 bucket is:</p>
      <p><code>=IF(AND(G2&gt;0, G2&lt;=30), F2, 0)</code></p>
      <p>
        Repeat the pattern with 60 and 90 for the next buckets, then use greater than 90 for the final one. The downloadable workbook references a Settings sheet instead of fixed thresholds, so you can change the bucket edges without rewriting every row.
      </p>

      <div className="not-prose my-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[620px] border-collapse text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              <th className="p-3 font-semibold text-foreground">Bucket</th>
              <th className="p-3 font-semibold text-foreground">Formula condition</th>
              <th className="p-3 font-semibold text-foreground">What it means</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-muted-foreground">
            <tr><td className="p-3 font-medium text-foreground">Current</td><td className="p-3">Days past due ≤ 0</td><td className="p-3">Not yet due</td></tr>
            <tr><td className="p-3 font-medium text-foreground">1–30</td><td className="p-3">0 &lt; days ≤ 30</td><td className="p-3">Recently past due</td></tr>
            <tr><td className="p-3 font-medium text-foreground">31–60</td><td className="p-3">30 &lt; days ≤ 60</td><td className="p-3">First escalation review</td></tr>
            <tr><td className="p-3 font-medium text-foreground">61–90</td><td className="p-3">60 &lt; days ≤ 90</td><td className="p-3">Second escalation review</td></tr>
            <tr><td className="p-3 font-medium text-foreground">90+</td><td className="p-3">Days &gt; 90</td><td className="p-3">Collections and write-off risk review</td></tr>
          </tbody>
        </table>
      </div>

      <h3>Step 4: Add customer subtotals and a grand total</h3>
      <p>
        Use a pivot table or SUMIF by customer to subtotal each bucket, then sum every bucket column for the portfolio total. The customer view tells you where concentration and follow-up sit; the grand total tells you how much cash is in each stage. Reconcile the result to open accounts receivable before acting on it.
      </p>

      <h2>What aging buckets should you use: 30/60/90 or custom?</h2>
      <h3>Standard 30/60/90 buckets</h3>
      <p>
        Current, 1–30, 31–60, 61–90, and 90+ buckets are a useful default for many B2B businesses. They provide a consistent view across customers and align with common reporting intervals. Treat the bucket as a prioritization aid, not proof that a particular invoice is uncollectible.
      </p>
      <h3>Custom buckets for Net 15 or Net 60 terms</h3>
      <p>
        If you issue Net 15 invoices, 30-day buckets can leave two weeks of overdue invoices in one broad group. You may prefer 1–15, 16–30, 31–45, and 46+ past-due intervals. For Net 60, standard 30-day buckets may already be suitable.
      </p>
      <p>
        <strong>Important:</strong> because days past due is calculated from each invoice's due date, a Net 60 invoice is not overdue on day 45. Do not shift the buckets to compensate for payment terms; the due date already does that. Change thresholds when you want the report to match your internal follow-up cadence.
      </p>

      <h2>How do you run an accounts receivable aging report in QuickBooks Online?</h2>
      <h3>Running the A/R Aging Summary report</h3>
      <p>
        Go to Reports, search for “A/R Aging Summary,” and open it. You will see each customer as a row, with balances split across current and past-due buckets. Use this view for the total picture of who owes what and how far behind each customer is.
      </p>
      <h3>Running the A/R Aging Detail report</h3>
      <p>
        Search Reports for “A/R Aging Detail” instead. It lists every open invoice and its due date, not just customer totals. Use it when you are ready to follow up and need the exact invoice number to reference.
      </p>
      <h3>Customizing the report date and aging periods</h3>
      <p>
        Select Customize to set an as-of date, such as month-end, and adjust the aging periods. Save a consistent monthly version so you can compare whether balances are moving into older buckets. Check the current QuickBooks help documentation if your menu labels differ, because product navigation can change.
      </p>

      <h2>How do you read and act on an aging report to collect faster?</h2>
      <h3>Which invoices should you review first?</h3>
      <p>
        Rank past-due invoices by bucket, balance, customer risk, dispute status, and recent commitments. Start with older invoices and large exposures, but do not ignore a new overdue invoice from a customer who usually pays on time. A broken promise-to-pay date may need a different action from an invoice with a missing purchase-order reference.
      </p>
      <h3>Turning the report into a weekly follow-up routine</h3>
      <p>
        Block a recurring review, pull the report, and work it in priority order. Older or sensitive accounts may need a personal call or email, while recent past-due items can use approved reminder sequences. Log each contact and any promise to pay with a date, so the next review starts from current commitments rather than reconstructing the conversation.
      </p>
      <h3>When to escalate, pause work, or review a write-off</h3>
      <p>
        Set thresholds before you need them. A second missed promise might trigger an owner review or a payment-plan discussion. Your credit policy may pause new work after a defined overdue threshold. If an invoice remains uncollected past 120 days with no response, flag it for review under your bad-debt policy rather than writing it off solely because of age.
      </p>

      <h2>How often should you review your AR aging report?</h2>
      <p>
        Weekly is a practical starting point when you issue 50–500 invoices a month. Monthly reviews can allow a Net 30 invoice to become well past due before anyone notices. Lower-volume businesses may find every two weeks sufficient. Choose a cadence based on invoice volume, terms, staffing, and customer risk.
      </p>
      <p>
        The cadence matters less than pairing it with action: every review should end with follow-up sent, disputes assigned, and promise-to-pay dates logged. If the report changes but no work moves, the process is observational rather than operational.
      </p>

      <h2>What are common mistakes when creating an AR aging report?</h2>
      <ol>
        <li><strong>Changing report dates without retaining snapshots.</strong> Save a fixed period-end version so bucket movement remains comparable.</li>
        <li><strong>Ignoring credit memos and partial payments.</strong> An unapplied credit or payment can make an invoice look overdue when the customer's true position differs.</li>
        <li><strong>Mixing currencies.</strong> Split the report by currency or convert at one documented, dated rate before adding balances.</li>
        <li><strong>Omitting customer subtotals.</strong> Portfolio totals alone can hide concentration in one account.</li>
        <li><strong>Manual re-keying.</strong> Export or sync source data rather than retyping figures, then reconcile the total to the authoritative system.</li>
      </ol>

      <h2>When does a spreadsheet stop being enough?</h2>
      <p>
        Your aging report is a snapshot. If refreshing it consumes your review time, if past-due invoices sit for two cycles before anyone acts, or if follow-up depends on whoever remembers, reporting is no longer the main bottleneck. Other signals include promises tracked in inboxes, unclear ownership, and balances that cannot be reconciled after credits or partial payments.
      </p>
      <p>
        Automation is useful when it connects current invoice data to the next action: a reminder, a task, a paused sequence after a reply, or an escalation with the correct context. It should not replace human decisions on disputes, payment plans, credits, or write-offs.
      </p>

      <h2>How do Recouply, Chaser, and Upflow approach this workflow?</h2>
      <p>
        <a href="https://www.chaserhq.com/" target="_blank" rel="noreferrer">Chaser</a> and <a href="https://www.upflow.io/" target="_blank" rel="noreferrer">Upflow</a> offer accounts-receivable follow-up and payment-collection workflows. Recouply.ai connects invoice monitoring with Revenue Intelligence, collections workflows, and customer risk context. Recouply plans start at $49 per month, with included invoice credits.
      </p>
      <p>
        The honest trade-off is that a spreadsheet is free and fully editable, but it never performs the follow-up. Choose automation when chasing, ownership, and response tracking—not reporting—are your bottleneck. Evaluate each product against your systems, controls, invoice volume, and customer relationships.
      </p>

      <h2>The Recouply.ai perspective</h2>
      <p>
        An aging report should remain a reliable financial view, but it becomes more useful when every bucket leads to an owned next step. Recouply.ai works alongside systems such as Stripe and QuickBooks so those systems remain the source of invoice and payment truth while your team gains a controlled workflow for outreach, risk, and exceptions.
      </p>

      <h2>Frequently asked questions</h2>
      <h3>Does QuickBooks Online have a built-in accounts receivable aging report?</h3>
      <p>
        Yes. A/R Aging Summary shows customer totals across buckets, while A/R Aging Detail lists individual open invoices and due dates. Both support an as-of date and customizable aging intervals.
      </p>
      <h3>How do I calculate days past due in Excel or Google Sheets?</h3>
      <p>
        Use <code>=MAX(0, TODAY()-B2)</code>, where B2 contains the due date. The formula returns 0 before the due date and the number of overdue days afterward. Excel and Google Sheets also provide date functions such as DAYS if you prefer a different calculation.
      </p>
      <h3>What is the difference between A/R Aging Summary and A/R Aging Detail?</h3>
      <p>
        Summary shows one row per customer with balances split across buckets. Detail shows each open invoice and due date. Use Summary for portfolio review and Detail when you need the exact invoice reference for follow-up.
      </p>
      <h3>Can I automate reminders for invoices in my aging buckets?</h3>
      <p>
        Yes. Connect current invoice data to an approved outreach workflow and pause routine reminders when a customer replies, disputes an invoice, or agrees to a payment plan. Automation should coordinate the work while people retain control over exceptions and financial decisions.
      </p>
      <h3>How does an aging report help estimate bad debt?</h3>
      <p>
        The 90+ bucket provides a visible pool for collectability review, but age alone is not an accounting conclusion. Combine aging with disputes, credits, payment history, customer communication, subsequent cash receipts, and your organization's write-off policy.
      </p>

      <div className="not-prose mt-10 rounded-xl border border-border bg-muted/30 p-6 text-center">
        <p className="font-semibold text-foreground">Ready to move from aging snapshots to an owned follow-up workflow?</p>
        <p className="text-muted-foreground">Connect your invoices and keep control of approvals, customer responses, and payment risk.</p>
        <Button asChild variant="outline"><Link to="/signup">Start Free</Link></Button>
      </div>
    </BlogPostLayout>
  );
};

export default AccountsReceivableAgingTemplate;
