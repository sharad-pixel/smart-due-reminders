/** Shared service definitions. Consulting packages are scoped privately; small-business setup has a public starting price. */
export const SMALL_BUSINESS_SETUP = {
  name: "Small Business Setup",
  startingPrice: 999,
  currency: "USD",
  inquiryPath: "/contact?intent=setup",
  description: "Get Stripe, QuickBooks, and other compatible business tools working with Recouply.ai, with hands-on setup and a clear handover.",
  includes: [
    "Stripe and QuickBooks connection setup",
    "Compatibility review for your other business tools",
    "Customer, invoice, and payment sync checks",
    "Recouply.ai workflow configuration and team walkthrough",
  ],
  scopeNote: "Final scope and price are confirmed before work begins. Recouply.ai and third-party subscriptions are separate; custom development is quoted separately.",
} as const;

export type ConsultingServiceId = "o2c" | "apps";

export interface ServicePackage {
  id: string;
  name: string;
  purpose: string;
  duration: string;
  includes: string[];
  deliverables: string[];
}

export interface ConsultingService {
  id: ConsultingServiceId;
  name: string;
  path: string;
  formAnchor: string;
  lookingFor: string;
  promise: string;
  audience: string;
  signals: string[];
  packages: ServicePackage[];
  process: { name: string; ours: string; yours: string }[];
  outcomes: string[];
  faqs: { q: string; a: string }[];
}

export const O2C_SERVICE: ConsultingService = {
  id: "o2c",
  name: "O2C Transformation",
  path: "/o2c-transformation",
  formAnchor: "assessment",
  lookingFor: "O2C Transformation",
  promise: "Redesign how orders become cash, across your people, processes, systems, controls and data.",
  audience: "For finance, revenue operations and billing leaders whose quote-to-cash process has outgrown spreadsheets, email and disconnected systems.",
  signals: [
    "Deals close, but invoices go out late or wrong.",
    "Nobody owns the handoffs between Sales, Deal Desk, Billing and Collections.",
    "Month-end depends on spreadsheets and a few key people.",
    "Approvals and exceptions live in email threads with no audit trail.",
    "Your ERP, CRM and billing systems disagree on the same customer or contract.",
    "Cash collection is slowing and you can't pinpoint where.",
  ],
  packages: [
    {
      id: "o2c-assessment",
      name: "O2C Assessment",
      purpose: "Understand how your order-to-cash process really works today and where it breaks.",
      duration: "Typically 3–6 weeks",
      includes: ["Stakeholder interviews", "Current-state process mapping", "System and data landscape review", "Control and exception review", "Automation and AI opportunity review"],
      deliverables: ["Current-state process map", "Gap and risk findings", "RACI and RAID baseline", "KPI framework", "Prioritized transformation roadmap"],
    },
    {
      id: "o2c-implementation",
      name: "O2C Redesign & Implementation",
      purpose: "Design the future-state process and put it into operation.",
      duration: "Typically 2–6 months",
      includes: ["Future-state workflow design", "Controls and approval design", "Integration and data design", "Workflow automation and dashboards", "Testing and change management"],
      deliverables: ["Future-state process and RACI", "Configured workflows and controls", "System handoff specifications", "Operational dashboards", "Rollout and training plan"],
    },
    {
      id: "o2c-advisory",
      name: "Ongoing O2C Advisory",
      purpose: "Keep the process healthy and improving after go-live.",
      duration: "Monthly, ongoing",
      includes: ["Regular operating reviews", "KPI and exception monitoring", "Risk and dependency tracking", "Workflow optimization"],
      deliverables: ["Monthly performance review", "Executive status reporting", "Improvement backlog with owners"],
    },
  ],
  process: [
    { name: "Kickoff", ours: "Confirm scope, goals and stakeholders", yours: "Name a sponsor and process owners" },
    { name: "Discover", ours: "Interview teams and map the current process", yours: "Share access to systems, reports and examples" },
    { name: "Design", ours: "Draft the future state, controls and roadmap", yours: "Review and approve decisions" },
    { name: "Implement", ours: "Build workflows, dashboards and integrations", yours: "Test with real cases and prepare teams" },
    { name: "Handover", ours: "Train, document and transition ownership", yours: "Run the new process with our support" },
  ],
  outcomes: [
    "Clear owners for every step from order to cash",
    "Fewer billing delays and invoice errors",
    "Approvals and exceptions tracked with an audit trail",
    "One trusted view of order, invoice and payment status",
    "A roadmap your leadership team agrees on",
  ],
  faqs: [
    { q: "How is pricing set?", a: "Each package has a fixed scope, and we agree on the price after a scoping call, based on your systems, teams and timeline." },
    { q: "Do we need to replace our systems?", a: "No. We design around your existing ERP, CRM, billing and accounting systems and only recommend changes where they clearly pay off." },
    { q: "How do you handle our data?", a: "We work within the access you grant, follow your security requirements and document every data source we use." },
    { q: "Do we have to use the Recouply platform?", a: "No. Many engagements use the platform for collections and risk insights, but the consulting work stands on its own." },
    { q: "Can we start with the assessment only?", a: "Yes. Most clients start with the assessment and decide on implementation once they've seen the findings." },
  ],
};

export const APPS_SERVICE: ConsultingService = {
  id: "apps",
  name: "Custom Business Applications",
  path: "/custom-business-applications",
  formAnchor: "scoping-call",
  lookingFor: "Custom Business Application",
  promise: "Purpose-built applications for the workflows your existing software doesn't fit.",
  audience: "For finance and operations teams running a critical process in spreadsheets, email or a patchwork of tools, where buying another platform doesn't make sense.",
  signals: [
    "A key process runs on a spreadsheet only one person understands.",
    "Approvals are chased by email and Slack.",
    "You'd need a whole new platform to solve one specific problem.",
    "Teams copy data between systems by hand.",
    "Leaders can't see status without asking around.",
  ],
  packages: [
    {
      id: "apps-discovery",
      name: "Use-Case Discovery",
      purpose: "Decide exactly what to build and whether building is the right answer.",
      duration: "Typically 1–3 weeks",
      includes: ["Workflow walkthroughs with users", "Data, systems and integration review", "Roles, approvals and controls definition", "Build-versus-buy assessment"],
      deliverables: ["Workflow and requirements document", "Data and controls specification", "Clickable concept or screen outline", "Build plan and timeline"],
    },
    {
      id: "apps-build",
      name: "Application Build",
      purpose: "Design, build and launch the application into your environment.",
      duration: "Typically 4–12 weeks",
      includes: ["Interface and workflow design", "Application development", "System connections", "Role-based access and audit history", "Testing with your users"],
      deliverables: ["Working application in production", "Connected data sources", "User guide and admin documentation", "Launch support"],
    },
    {
      id: "apps-iterate",
      name: "Run & Iterate",
      purpose: "Keep the application running and improve it as needs change.",
      duration: "Monthly, ongoing",
      includes: ["Support and monitoring", "Enhancement requests", "New modules and reports", "Usage reviews"],
      deliverables: ["Prioritized enhancement roadmap", "Regular releases", "Usage and health reporting"],
    },
  ],
  process: [
    { name: "Identify", ours: "Clarify the problem and success criteria", yours: "Bring the process owner and examples" },
    { name: "Map", ours: "Document the workflow, data and controls", yours: "Confirm how the work really happens" },
    { name: "Build", ours: "Design and develop the application", yours: "Review progress and give feedback" },
    { name: "Connect & test", ours: "Connect systems and test end to end", yours: "Test with real cases and approve launch" },
    { name: "Launch & iterate", ours: "Deploy, train and improve", yours: "Roll out to users and share feedback" },
  ],
  outcomes: [
    "The process runs in one place instead of spreadsheets and email",
    "Approvals, owners and history are visible to everyone involved",
    "Data flows between systems without manual copying",
    "No extra licenses or platform you don't fully use",
  ],
  faqs: [
    { q: "How is pricing set?", a: "Each package has a fixed scope, and we agree on the price after a scoping call, once we understand the workflow and its integrations." },
    { q: "Who owns the application?", a: "The application is built for your business and your workflow. We agree on ownership and hosting during scoping." },
    { q: "Which systems can it connect to?", a: "Common finance and revenue systems such as Salesforce, HubSpot, NetSuite, QuickBooks, Stripe and data warehouses, depending on their available connections." },
    { q: "How is security handled?", a: "Applications include role-based access and audit history, and are designed around your security and data requirements." },
    { q: "What if we're not sure building is right?", a: "That's what Use-Case Discovery is for. Sometimes the answer is to redesign the process or use a tool you already have." },
  ],
};

export const CONSULTING_SERVICES = [O2C_SERVICE, APPS_SERVICE];

export const findPackage = (service: ConsultingService, id: string | null) =>
  service.packages.find((p) => p.id === id);
