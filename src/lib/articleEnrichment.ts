export interface ArticleAnswer {
  question: string;
  answer: string;
}

export interface ArticleEnrichment {
  definition: string;
  answers: ArticleAnswer[];
  modified: string;
}

export const ARTICLE_CONTENT_MODIFIED = "2026-12-09";

/**
 * Editorial additions shared by the live article and its static HTML.
 * Each answer starts with a direct response and adds operational detail.
 */
export const ARTICLE_ENRICHMENT: Record<string, ArticleEnrichment> = {
  "celebrate-cash": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Cash collection is the process of turning a customer's commitment to pay into money available for payroll, vendors, and growth.",
    answers: [
      { question: "How can finance teams celebrate cash without distracting sales?", answer: "Recognize both milestones separately and connect them to the same customer outcome. Keep the bookings celebration, then mark invoice settlement in a shared channel or team review with the account owner and the people who resolved billing or payment issues. Avoid ranking individuals by dollars collected, which can encourage unhelpful pressure on customers. The goal is to make the full order-to-cash cycle visible, not to turn finance into a second sales leaderboard." },
      { question: "Which cash metrics belong beside bookings reports?", answer: "Add open receivables, overdue balances, days past due, and promise-to-pay status to the operating review that already covers bookings. These measures show whether commercial momentum is becoming usable cash without confusing recognized revenue with collected funds. Segment the view by customer, owner, and due date so the team can act on exceptions. A balanced report also records disputes and approved payment plans, preventing a large overdue number from hiding the work already underway." },
    ],
  },
  "power-of-outreach": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Payment outreach is the planned communication that tells a customer what is due, when it is due, how to pay, and where to resolve a problem.",
    answers: [
      { question: "When should the first payment reminder go out?", answer: "Send the first reminder before or on the due date, using the customer's agreed terms and the invoice delivery date as the starting point. A pre-due message can confirm that the invoice reached the right accounts payable contact and that the payment link or bank details work. A due-date reminder should state the amount, invoice reference, and payment route without accusatory language. Later messages can then respond to actual aging, promises, disputes, or missing information rather than repeating a generic template." },
      { question: "What should every payment reminder include?", answer: "Every reminder should include the customer name, invoice number, amount, due date, and a direct way to pay or ask a question. Add purchase-order or service-period references when the customer needs them for internal matching. If a previous message produced a promise or dispute, acknowledge that context instead of restarting the sequence. Keep the sender, reply address, and business identity consistent so accounts payable can trust the message and route it correctly." },
      { question: "Where does human review matter in automated outreach?", answer: "Human review matters when a customer disputes the invoice, requests a payment plan, promises a date, or shows a change in risk. Automation is well suited to scheduling, drafting, and routine reminders; people should own exceptions and sensitive relationships. Set rules that pause the standard sequence when a reply arrives and create a task with the relevant invoice and conversation history. This prevents contradictory messages and gives the account owner enough context to respond once, accurately." },
      { question: "How can a team measure outreach quality?", answer: "Measure whether outreach produces a usable response or payment, not just whether messages were sent. Track delivery failures, replies, disputes, promises to pay, payment dates, and the number of manual touches by invoice. Compare timing and sequence paths within your own customer base rather than relying on universal claims about the best day or wording. Review a sample of messages with finance and customer-facing owners to check accuracy, tone, and whether the next action was clear." },
    ],
  },
  "cash-leakage": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Cash leakage is the gap between revenue a business expects to collect and the cash it actually receives because of errors, delays, disputes, or missed obligations.",
    answers: [
      { question: "Where should finance look for cash leakage first?", answer: "Start at handoffs where ownership changes: signed contract to billing, delivered service to invoice, invoice to accounts payable, and customer reply to collection owner. Compare the contract or order data with the invoice and payment record, then review unresolved replies and credits. These checkpoints reveal missing billing details, unapplied payments, and work that nobody owns. A single aging total can locate exposure, but only the handoff review explains why the cash stopped moving." },
      { question: "How can a team prevent leakage without adding more manual checks?", answer: "Use validation at the point of entry and route only exceptions to people. Required invoice references, customer contacts, due dates, and payment identifiers can be checked automatically before outreach or reconciliation begins. When a record fails, assign an owner and preserve the reason so the same problem does not return next month. This focuses review on incomplete or inconsistent records while allowing clean invoices and payments to continue through the process." },
    ],
  },
  "future-of-ai-in-collections": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "AI in collections is the use of machine-assisted analysis and drafting to prioritize receivables, prepare outreach, and route exceptions under human-defined controls.",
    answers: [
      { question: "Which collections decisions should remain with people?", answer: "People should retain decisions that change customer obligations, approve credits or payment plans, resolve disputes, and handle sensitive escalations. AI can summarize history and propose a next step, but those actions affect legal, financial, and relationship outcomes. Define approval thresholds and record who accepted or changed a recommendation. This keeps automation accountable and creates useful evidence for process review without presenting an AI suggestion as an authoritative financial decision." },
      { question: "What data does an AI collections workflow need?", answer: "A reliable workflow needs accurate invoice amounts, currency, due dates, payment status, customer contacts, and the latest conversation context. Contract terms, disputes, promises, and credit limits add important exceptions. If these inputs are incomplete, the system should flag the gap instead of inventing an answer. Keep source identifiers and timestamps so users can trace a recommendation back to the invoice, payment, or reply that produced it." },
    ],
  },
  "revenue-does-not-equal-cash-flow": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Revenue is income recognized under accounting rules, while cash flow is the movement of money into and out of the business during a period.",
    answers: [
      { question: "Why can profitable revenue growth still create cash pressure?", answer: "Growth can increase receivables, implementation costs, payroll, and vendor payments before customer cash arrives. Longer terms or slower payment widen that timing gap even when the income statement looks healthy. Review the cash conversion cycle alongside revenue and margin, and separate contracted future revenue from collectible invoices. Finance can then identify whether the pressure comes from billing delays, disputes, customer concentration, or payment behavior rather than treating every gap as a collections problem." },
      { question: "How should leaders connect revenue and cash reporting?", answer: "Use a shared customer and invoice view that links the contract, billing schedule, recognized revenue where relevant, open balance, and payment history. The purpose is not to merge accounting measures into one number; it is to make their timing and ownership visible. Reconcile open invoices to the receivables balance and investigate differences. Add expected payment dates and dispute status to operating reviews so forecast discussions reflect what can actually be collected." },
    ],
  },
  "rise-of-collections-intelligence": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Revenue Intelligence is a connected view of contracts, invoices, payments, customer behavior, and risk that helps teams choose and record the next financial action.",
    answers: [
      { question: "How is Revenue Intelligence different from an aging report?", answer: "An aging report groups open balances by time, while Revenue Intelligence adds context such as disputes, promises, engagement, payment history, contract terms, and credit exposure. Aging remains essential, but it does not explain which customer needs an invoice copy, which account has promised payment, or which balance exceeds an approved limit. The intelligence layer connects those signals to an owner and next step while keeping the ledger or billing system authoritative." },
      { question: "What should a team evaluate before adopting Revenue Intelligence?", answer: "Check whether the product reconciles to source invoices and payments, preserves customer and account scope, and shows why a risk or recommendation was produced. Confirm that users can pause outreach, approve exceptions, export records, and correct source data. Evaluate integration behavior when a connection expires or an invoice changes. These operational checks matter more than a broad AI label because they determine whether the resulting workflow is reliable enough to use with customers." },
    ],
  },
  "timing-matters-more-than-tone": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Collections timing is the choice of when to confirm, remind, follow up, or escalate based on invoice terms and the customer's latest response.",
    answers: [
      { question: "How should timing change after a customer replies?", answer: "Stop the standard reminder sequence and base the next action on the reply. A dispute needs an owner and resolution task; a promise to pay needs a dated follow-up; a request for documents needs the correct file and recipient. Sending the next scheduled message regardless of context makes the process feel automated in the wrong way. Resume routine reminders only when the exception is closed or the promised date passes without payment." },
      { question: "Which timing rules should be tested first?", answer: "Begin with invoice delivery confirmation, a due-date reminder, and a short follow-up after the due date. Keep wording and audience consistent while your team compares response and payment behavior, then adjust one interval at a time. Include customer time zones, weekends, and internal accounts payable cycles where known. Use your own results rather than assuming one universal cadence works for every industry, invoice size, or relationship." },
    ],
  },
  "engagement-as-credit-signal": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Engagement is a credit signal when customer actions such as replies, disputes, promises, and document requests help explain current payment risk.",
    answers: [
      { question: "Which engagement signals are useful for credit review?", answer: "Useful signals include a confirmed invoice receipt, a specific dispute, a promise with a date, a changed accounts payable contact, and repeated unanswered delivery failures. Interpret them with invoice history and exposure rather than treating email opens as proof of willingness or ability to pay. A responsive customer may still need a payment plan, while silence may reflect a wrong contact. Record the source and date so reviewers can assess the signal in context." },
      { question: "What safeguards should apply to engagement-based risk?", answer: "Give users a way to inspect and correct the underlying events, and do not present an AI estimate as a credit bureau decision. Avoid using irrelevant personal data or inferring sensitive characteristics. Combine engagement with balances, payment history, approved limits, and public business information where appropriate. Require human confirmation before changing a limit or restricting expansion, and retain the reason for the decision so the policy can be reviewed for consistency." },
    ],
  },
  "hidden-cost-of-delayed-payments": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "The cost of delayed payments is the financing, operating, and opportunity cost created while an open invoice remains unpaid after its expected date.",
    answers: [
      { question: "How can finance quantify the operating cost of delay?", answer: "Track the time spent on reminder preparation, invoice retrieval, dispute coordination, reconciliation, and management review for overdue accounts. Use your team's actual loaded cost and observed effort rather than a generic savings claim. Add borrowing or financing costs only when the business can support the assumption with its own rates. Separating operating effort from financing cost makes the analysis easier to audit and shows which delays require process fixes rather than more outreach." },
      { question: "Why do late payments affect more than the finance team?", answer: "Late payments can hold up hiring, purchasing, customer delivery decisions, and investment because leaders cannot rely on the expected cash timing. Sales and customer teams may also be pulled into disputes or payment negotiations without the necessary history. A shared account timeline reduces that coordination cost by showing what was sent, what the customer said, and who owns the next step. The aim is fewer surprises and cleaner handoffs, not simply more messages." },
    ],
  },
  "data-trust-in-ar-automation": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Data trust in accounts receivable is the ability to trace balances, contacts, payments, and recommendations to accurate source records and controlled updates.",
    answers: [
      { question: "Which AR data checks should block automation?", answer: "Block automation when a record lacks a valid customer, invoice identifier, amount, currency, due date, or payment status. Also stop outreach when the customer address fails delivery or an active dispute or suppression rule applies. Warnings such as a missing optional purchase-order reference can be routed for review without stopping every clean row. Record the rule and reason so imported data does not silently reach customers or payment matching." },
      { question: "How should corrections flow back to source systems?", answer: "Make the authoritative system and ownership explicit for each field. A Recouply-owned manual invoice can be edited locally, while a synced Stripe or QuickBooks invoice may need settlement or correction in the source system. Preserve source identifiers and warn users when a local status change will not sync back. After a correction, compare source fields before writing and keep an audit record so users can distinguish a fresh update from a repeated sync." },
    ],
  },
  "spreadsheets-to-systems-of-record": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "A system of record is the authoritative place where a business stores and updates a defined set of financial or customer data.",
    answers: [
      { question: "When is a spreadsheet no longer enough for AR?", answer: "A spreadsheet becomes risky when several people update overlapping versions, customer replies trigger different actions, or balances cannot be reconciled to invoices and payments. Other signs include unclear approval ownership and no reliable history of who changed a status. The answer may be a connected workflow rather than replacing every spreadsheet at once. Identify which data belongs in Stripe, QuickBooks, an ERP, or another source, then move the operational handoffs into a controlled system." },
      { question: "What should migrate before a collections workflow goes live?", answer: "Migrate open invoices with accurate balances, due dates, currencies, customer contacts, source identifiers, and any active disputes or payment promises. Validate totals against the source before enabling outreach, and exclude closed or duplicate records. Bring across only the history needed for context and audit, with clear dates and owners. Run a small reconciliation after import so the team can prove that the new workflow begins from the same open receivables position." },
    ],
  },
  "predictive-collections-revenue-risk": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Predictive collections is the use of current invoice, payment, and customer signals to identify which receivables may need action before they become more difficult to collect.",
    answers: [
      { question: "What inputs should a revenue-risk prediction use?", answer: "Use verifiable inputs such as days past due, open balance, prior payment timing, disputes, promises, delivery problems, credit-limit utilization, and changes in engagement. Keep the data timestamped because a risk assessment is only valid for a particular state of the account. Do not treat a generated score as a fact about the customer's finances. Show the contributing signals and let a reviewer correct the record before taking action." },
      { question: "How should teams validate a collections risk score?", answer: "Compare the score with subsequent payment, dispute, and promise outcomes on your own records, and review errors by customer segment and invoice size. Check that a sync or corrected payment updates the assessment rather than leaving a stale risk label. A useful score helps prioritize work and explains its drivers; it should not automatically change credit terms or send escalation messages without a policy and accountable owner." },
    ],
  },
  "next-generation-ar-teams": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "A human-and-AI AR operating model is a division of work in which software handles routine preparation and monitoring while people own approvals, customer decisions, exceptions, and controls.",
    answers: [
      { question: "Which AR work is best suited to AI assistance?", answer: "AI assistance is useful for summarizing account history, drafting context-aware reminders, classifying replies, suggesting invoice matches, and surfacing changes in risk. These tasks benefit from speed and consistency but still depend on clean source data. Routine scheduling and record updates can run within defined rules. Decisions about disputes, credits, payment plans, legal threats, and sensitive customer relationships need accountable human owners." },
      { question: "How should roles and controls change with AI?", answer: "Document who owns each workflow, who can approve drafts, who can change credit or outreach settings, and who reviews failures. RACI and RAID records should link to actual workstreams and decisions rather than sit in a separate spreadsheet. Give team members a way to override recommendations and record why. Measure review workload and exception outcomes so automation reduces repetitive work without creating a larger hidden queue of unchecked suggestions." },
    ],
  },
  "next-era-of-finance-transformation": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Finance transformation is the deliberate redesign of financial processes, data, controls, roles, and technology to improve how work moves from transaction to decision.",
    answers: [
      { question: "Which finance workflow is a good first candidate?", answer: "Choose a narrow process with a named owner, repeated manual handoffs, and data already available in existing systems. Billing readiness or write-off approval is often easier to bound than a full order-to-cash redesign. Document the current steps, exceptions, and control points before selecting technology. A good candidate can be tested with a small user group and measured through cycle time, touches, errors, or visibility without promising a fixed improvement." },
      { question: "How can finance avoid creating application sprawl?", answer: "Maintain one inventory of purpose-built applications with business and technical owners, data sources, access rules, and support arrangements. Review new requests against existing platforms and workflows before building. Retire the spreadsheet or process the application replaces when it is safe, and set a review date for continuing need. Governance makes the lower cost of building useful rather than allowing dozens of disconnected tools to reproduce the original problem." },
    ],
  },
  "from-spreadsheet-to-business-application": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "A purpose-built business application is a focused piece of software designed around one organization's workflow, data, roles, controls, and approvals.",
    answers: [
      { question: "What should teams preserve from the original spreadsheet?", answer: "Preserve the field definitions, valid statuses, exception rules, approval thresholds, and examples that users rely on. Do not automatically preserve hidden tabs, duplicate columns, or manual steps that exist only because the file lacks a workflow. Interview the people who maintain and use the tracker, then reconcile their interpretations. The spreadsheet is evidence about the process, not a complete technical specification." },
      { question: "When should the old spreadsheet be retired?", answer: "Retire it after the application has been reconciled to source data, tested against real exceptions, and adopted by the responsible users. Run both in parallel only for a defined review period with one authoritative record, otherwise updates will diverge. Export or archive the historical file according to retention requirements. Communicate which system now owns each field so an old shared link does not continue to collect approvals or changes." },
    ],
  },
  "ai-changing-economics-of-custom-business-software": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "AI-assisted development is the use of AI to help design, generate, test, and document software while people remain responsible for architecture and operation.",
    answers: [
      { question: "Which software costs remain after AI-assisted building?", answer: "Discovery, security review, integration, testing, data migration, monitoring, support, and change management remain real costs. AI can shorten the production of an initial interface or routine logic, but someone must validate requirements and operate the application. Budget for ownership after launch and for updates when policies or source systems change. Comparing only initial build effort with a platform subscription leaves out the largest long-term responsibilities." },
      { question: "How should finance evaluate an AI-built application?", answer: "Review it against the same control standard as any other business software: authenticated access, appropriate permissions, audit history, reliable source data, tested calculations, and a recovery path. Inspect generated code or configuration with a technical partner and test failure cases. Ask how data can be exported and how the application will be maintained. Faster creation is valuable only when the resulting workflow is understandable and supportable." },
    ],
  },
  "build-vs-buy-wrong-question-modern-finance": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Buy, build, and compose is a technology decision framework that separates standardized capabilities, differentiated workflows, and cross-system coordination.",
    answers: [
      { question: "When should a finance team buy instead of build?", answer: "Buy when the capability is standardized, widely available, and central enough to justify a mature vendor's controls and support. General ledger, payroll, payment processing, and tax calculation commonly fit this pattern. Building a comparable capability can divert effort from the workflow that actually differentiates the business. The decision should still consider integration and data portability, but it should not treat configuration flexibility as a reason to recreate mature infrastructure." },
      { question: "What does a composed finance process look like?", answer: "A composed process connects authoritative systems with a focused operational layer. For example, CRM and billing remain sources for opportunity and invoice data while an application checks billing readiness, routes exceptions, and records approvals. Each handoff has an owner, and failures are visible. The composed layer does not become a second ledger or CRM; it coordinates the work that those systems do not manage together." },
    ],
  },
  "missing-layer-in-finance-transformation": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "The operational application layer is the set of focused workflows that coordinate approvals, exceptions, handoffs, and decisions around systems of record.",
    answers: [
      { question: "Why do systems modernizations leave manual work behind?", answer: "Core projects often prioritize stable records and transactions while cross-team exceptions remain outside the project boundary. A new ERP can hold cleaner invoice data without deciding who resolves a billing dispute or which evidence a write-off needs. Those steps continue in email unless the operating model addresses them explicitly. Map the handoffs and decisions alongside the system implementation so the manual layer is visible rather than discovered after launch." },
      { question: "How can leaders identify the missing operational layer?", answer: "Follow one real transaction across departments and record every spreadsheet, inbox, chat message, and manual approval used to complete it. Mark the authoritative data source and the owner at each step. Repeated rekeying, unclear status, and decisions without evidence are signs of a missing workflow. Prioritize a small number of shared gaps rather than building separate tools for every local inconvenience." },
    ],
  },
  "erp-shouldnt-solve-every-finance-problem": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "An ERP is a system of record for core financial and operational transactions, not necessarily the best place for every changing cross-team workflow.",
    answers: [
      { question: "Which workflows should stay inside the ERP?", answer: "Keep core posting, ledger, invoice, credit, and standardized financial transactions in the ERP when it already supports the required controls. Moving those capabilities outside can create reconciliation and audit problems. A connected application is more suitable for changing approvals, cross-system handoffs, or exception work that the ERP does not coordinate well. The boundary should be explicit about which system owns each field and final financial outcome." },
      { question: "What is the risk of too much ERP customization?", answer: "Heavy customization can make upgrades, testing, and support harder while embedding rules that change frequently into a system designed for stable transactions. It can also obscure ownership when only a small technical group understands the changes. This does not mean customization is always wrong; it means each change needs a clear reason and lifecycle. Compare it with a connected workflow that leaves the ERP standard and preserves authoritative records." },
    ],
  },
  "raci-and-raid-shouldnt-live-in-spreadsheets": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "RACI defines who is responsible, accountable, consulted, and informed, while a RAID log records risks, assumptions, issues, and dependencies.",
    answers: [
      { question: "How should RACI and RAID connect to delivery work?", answer: "Link each responsibility, risk, issue, and dependency to a workstream, owner, due date, and current status. A decision or escalation should update the same record rather than create a separate slide or email version. Review aging items in the governance meeting and preserve closure evidence. This turns governance from static documentation into an operating record that helps people see what needs action." },
      { question: "Who should own a transformation RAID item?", answer: "Give every item one accountable owner even when several people contribute. The owner coordinates the next action, due date, escalation, and evidence needed to close or accept the item. Dependencies may involve another team, but shared responsibility should not mean no responsibility. Record when ownership changes and keep the history so reviewers understand how the item reached its current state." },
    ],
  },
  "order-to-cash-perfect-candidate-purpose-built-applications": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Order-to-Cash is the connected process that moves a customer order through contract, fulfillment, billing, collection, payment application, and financial review.",
    answers: [
      { question: "Where do O2C handoffs most often need a purpose-built workflow?", answer: "Common candidates include contract-to-billing readiness, non-standard term review, dispute resolution, collection escalation, and payment matching exceptions. These steps cross systems and require business-specific rules or evidence. Start with one handoff where source data is reliable and the owner is clear. Keep invoice creation, payment processing, and accounting in their authoritative platforms unless there is a specific reason to change them." },
      { question: "How should an O2C application handle exceptions?", answer: "Represent the exception as a record with type, owner, status, amount, related invoice or contract, and resolution evidence. Route it using agreed thresholds and pause contradictory automation while it is active. When resolved, write the appropriate outcome back to the source system and retain the decision history. Exception handling is often more valuable than another dashboard because it gives the next action a controlled home." },
    ],
  },
  "finance-transformation-stack-of-the-future": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "A finance technology stack is the connected set of recordkeeping, data, workflow, intelligence, and governance capabilities used to run finance operations.",
    answers: [
      { question: "Which layer should own financial truth?", answer: "The designated system of record should own each financial data element and transaction, with other layers reading or writing through controlled integrations. Analytics and AI can interpret the data, and applications can coordinate work, but they should not silently create competing balances. Document ownership field by field where systems overlap. Reconciliation and source timestamps help users know whether they are looking at current information." },
      { question: "How should governance span the finance stack?", answer: "Use common identity, access, data-handling, change-review, and audit expectations across purchased platforms and purpose-built applications. Maintain owners for integrations and workflows as well as for systems. A governance record should connect RACI, RAID, approvals, and control evidence to the actual work. This avoids a situation where the ERP is tightly controlled while a connected application handles sensitive approvals without equivalent oversight." },
      { question: "What should finance leaders modernize first?", answer: "Start with the bottleneck that prevents reliable work from moving, not automatically with the oldest platform. If invoice and payment records reconcile but disputes are untracked, a workflow may matter more than replacing the ledger. If source balances disagree, fix data ownership and integration before adding intelligence. A layer-by-layer assessment helps direct investment to the actual constraint while preserving systems that still perform their role well." },
    ],
  },
  "finance-teams-becoming-application-builders": {
    modified: ARTICLE_CONTENT_MODIFIED,
    definition: "Finance application building is the practice of finance domain experts shaping workflow software with technical partners, shared platforms, and formal controls.",
    answers: [
      { question: "Does application building mean finance works without IT?", answer: "No. Finance contributes process rules, exceptions, controls, and user acceptance while IT and security help with architecture, identity, data access, and support. The partnership can move faster when a working prototype makes requirements concrete, but production approval should not be bypassed. Agree which platform and data patterns are approved before teams build multiple applications." },
      { question: "What skills help finance teams design useful applications?", answer: "Process mapping, data definition, control design, exception analysis, and clear acceptance tests are more important than learning a particular coding tool. Finance users should explain what triggers work, which fields are authoritative, who may approve, and what evidence is required. Technical partners can translate that specification into a maintainable application. Reviewing real examples and failure cases is usually more useful than beginning with a feature list." },
    ],
  },
};

export const ADDITIONAL_ARTICLE_DEFINITIONS: Record<string, string> = {
  "death-of-traditional-collections": "Traditional collections is a reactive approach to overdue invoices that relies on aging queues, manual follow-up, and limited customer context.",
  "set-it-and-forget-it-automation": "Collections automation is the use of defined rules, schedules, and approval controls to coordinate invoice follow-up without repetitive manual preparation.",
  "risk-as-a-real-time-operational-system": "Real-time revenue risk is a current assessment of payment and customer signals that triggers an owned operational response rather than a static report.",
  "why-collections-needs-a-crm": "A collections system of action is a controlled workflow layer for customer context, invoice risk, outreach, tasks, and decisions around authoritative finance records.",
  "hidden-cost-of-contract-oversight": "Contract oversight is the continuing review of commercial terms, dates, obligations, and billing details after an agreement is signed.",
  "every-revenue-problem-starts-with-a-contract": "Contract-to-cash is the connected process that turns signed commercial terms into billing, revenue, collection, and payment outcomes.",
  "order-forms-as-structured-data": "Structured order-form data is a validated set of fields for pricing, terms, dates, entities, and obligations that finance systems can query and use.",
  "reactive-revenue-operations-costing-millions": "Reactive revenue operations is an operating model in which teams discover and correct contract, billing, renewal, and collection problems only after they surface.",
  "from-ocr-to-revenue-intelligence": "Optical character recognition is the conversion of document images into text, while Revenue Intelligence connects the resulting data to obligations, risk, and action.",
  "accounts-receivable-aging-report-template": "An accounts receivable aging report is a list of unpaid invoices grouped into current and past-due buckets using each invoice's due date and open balance.",
};

export const getArticleEnrichment = (slug: string) => ARTICLE_ENRICHMENT[slug];
export const getArticleDefinition = (slug: string) =>
  ARTICLE_ENRICHMENT[slug]?.definition ?? ADDITIONAL_ARTICLE_DEFINITIONS[slug];
export const getArticleModified = (slug: string, publishDate: string) =>
  ARTICLE_ENRICHMENT[slug]?.modified ??
  (ADDITIONAL_ARTICLE_DEFINITIONS[slug] ? ARTICLE_CONTENT_MODIFIED : publishDate);
