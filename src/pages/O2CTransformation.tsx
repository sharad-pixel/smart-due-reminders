import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { O2C_SERVICE, APPS_SERVICE, findPackage } from "@/lib/consultingServices";
import { ServiceHero, ServiceSignals, ServicePackages, ServiceProcess, ServiceOutcomes, ServiceFAQ, OtherServiceLink } from "@/components/marketing/services/ServiceSections";
import { Search, PenTool, Hammer, ShieldCheck, TrendingUp, Sparkles, CheckCircle2 } from "lucide-react";
import MarketingLayout from "@/components/layout/MarketingLayout";
import SEOHead from "@/components/seo/SEOHead";
import { PlatformReminder, O2CFinalCTA } from "@/components/marketing/o2c/O2CLandingSections";
import O2CLeadForm from "@/components/marketing/o2c/O2CLeadForm";

const stages = [
  { icon: Search, name: "Discover", items: ["Processes", "Systems", "Teams", "Roles", "Controls", "Data flows", "Approvals", "Exceptions", "Manual processes", "Spreadsheets", "Bottlenecks"] },
  { icon: PenTool, name: "Design", items: ["Future-state process", "RACI", "RAID", "Workflow design", "System requirements", "Controls", "Automation opportunities", "Data requirements", "KPI framework", "Transformation roadmap"] },
  { icon: Hammer, name: "Build", items: ["Custom business applications", "Workflows & approvals", "Dashboards", "AI capabilities", "Integrations"] },
  { icon: ShieldCheck, name: "Govern", items: ["RACI", "RAID", "Milestones", "Risks", "Dependencies", "Decisions", "Controls", "Owners", "Status", "Executive reporting"] },
  { icon: TrendingUp, name: "Optimize", items: ["Process bottlenecks", "Manual activity", "Exceptions", "Delays", "Risks", "Automation opportunities", "Workflow improvements"] },
];

const workstreams = [
  { w: "Deal Desk", o: "Sales Ops", s: "On Track", r: 2, d: "CLM" },
  { w: "Billing", o: "Finance", s: "At Risk", r: 5, d: "ERP" },
  { w: "Collections", o: "AR", s: "On Track", r: 1, d: "CRM" },
  { w: "Cash Application", o: "Treasury", s: "Blocked", r: 3, d: "Bank" },
  { w: "Revenue", o: "Accounting", s: "On Track", r: 2, d: "Billing" },
];
const statusCls: Record<string, string> = {
  "On Track": "bg-accent/15 text-accent",
  "At Risk": "bg-primary/15 text-primary",
  Blocked: "bg-destructive/15 text-destructive",
};

const ecosystem = ["Salesforce", "HubSpot", "Workday", "NetSuite", "SAP", "Stripe", "Zuora", "QuickBooks", "DocuSign", "Banks", "Data Warehouses"];
const clientSpecific = ["Workflows", "Roles", "Policies", "Controls", "Data mappings", "Approval rules", "AI instructions", "System architecture", "Governance models"];

const expertise = ["Collections", "Revenue Accounting", "Billing", "Deal Desk", "Quote-to-Cash", "Order-to-Cash", "Finance Systems", "Revenue Operations", "Controls", "Finance Transformation"];

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">{children}</h2>
);

export default function O2CTransformation() {
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const selectedPackage = findPackage(O2C_SERVICE, new URLSearchParams(search).get("package"));
  useEffect(() => {
    if (hash === "#custom-applications") { navigate(APPS_SERVICE.path, { replace: true }); return; }
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [hash, search, navigate]);

  return (
    <MarketingLayout>
      <SEOHead
        title="O2C Transformation · Recouply.ai"
        description="Customized Order-to-Cash transformation services designed around your systems, data, controls, and operating model — from assessment to execution."
        canonical="https://recouply.ai/o2c-transformation"
      />

      <ServiceHero service={O2C_SERVICE} eyebrow="O2C Transformation" title="Transform O2C Around the Way Your Business Actually Operates" />
      <ServiceSignals service={O2C_SERVICE} />
      <ServicePackages service={O2C_SERVICE} />
      <ServiceProcess service={O2C_SERVICE} />
      <ServiceOutcomes service={O2C_SERVICE} />

      {/* Methodology */}
      <section className="container mx-auto px-4 sm:px-6 py-20">
        <H2>Assess. Design. Build. Govern. Optimize.</H2>
        <p className="mt-3 max-w-2xl text-muted-foreground">Transform around your business — not the other way around.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stages.map((s, i) => (
            <div key={s.name} className={`rounded-xl border p-6 ${s.name === "Build" ? "border-primary/40 bg-primary/5" : "border-border bg-card"}`}>
              <div className="flex items-center justify-between">
                <s.icon className="h-5 w-5 text-primary" />
                <span className="text-xs font-mono text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold uppercase tracking-wide">{s.name}</h3>
              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {s.items.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* RACI + RAID */}
      <section className="border-y border-border/60 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 py-20 grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <H2>Govern Transformation in the Same Environment You Build It</H2>
            <p className="mt-4 text-muted-foreground">
              RACI and RAID become interactive operating components — connected to workstreams, owners, and dependencies — rather than static spreadsheets.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
              <div><div className="font-semibold mb-2">RACI</div>{["Responsible", "Accountable", "Consulted", "Informed"].map((x) => <div key={x} className="text-muted-foreground">{x}</div>)}</div>
              <div><div className="font-semibold mb-2">RAID</div>{["Risks", "Assumptions", "Issues", "Dependencies"].map((x) => <div key={x} className="text-muted-foreground">{x}</div>)}</div>
            </div>
          </div>
          <div className="lg:col-span-3 rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="text-xs text-muted-foreground mb-3">Illustrative example</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[480px]">
                <thead><tr className="text-left text-muted-foreground border-b border-border">
                  {["Workstream", "Owner", "Status", "Risks", "Dependencies"].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}
                </tr></thead>
                <tbody>
                  {workstreams.map((r) => (
                    <tr key={r.w} className="border-b border-border/50 last:border-0">
                      <td className="py-2.5 pr-3 font-medium">{r.w}</td>
                      <td className="pr-3">{r.o}</td>
                      <td className="pr-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusCls[r.s]}`}>{r.s}</span></td>
                      <td className="pr-3">{r.r}</td>
                      <td>{r.d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm">
              <div className="font-medium">“What is preventing Billing from going live?”</div>
              <div className="mt-2 flex gap-2 text-muted-foreground">
                <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                The primary blockers are customer master cleanup and ERP configuration. Both dependencies affect 60% of currently open Billing issues.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Client-specific workflows */}
      <section className="container mx-auto px-4 sm:px-6 py-20 text-center">
        <H2>Your Systems. Your Data. Your O2C.</H2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Recouply designs transformation workflows around your existing technology environment rather than forcing
          your organization into a predefined operating model.
        </p>
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
          {ecosystem.map((e) => <span key={e} className="rounded-lg border border-border bg-card px-4 py-2 text-sm">{e}</span>)}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">Integration and workflow design may vary based on client systems and engagement scope.</p>
      </section>

      {/* Client environments */}
      <section className="container mx-auto px-4 sm:px-6 pb-20">
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 grid gap-8 lg:grid-cols-2">
          <div>
            <H2>Designed Around Client-Specific Requirements</H2>
            <p className="mt-4 text-muted-foreground">
              Transformation solutions can be designed around client-specific security, access, infrastructure, and data requirements.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {clientSpecific.map((c) => <li key={c} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" />{c}</li>)}
          </ul>
        </div>
      </section>

      <ServiceFAQ service={O2C_SERVICE} />

      {/* Why Recouply */}
      <section className="container mx-auto px-4 sm:px-6 py-20 text-center">
        <H2>O2C Expertise Meets Modern AI and Workflow Technology</H2>
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
          {expertise.map((e) => <span key={e} className="rounded-full border border-border px-3 py-1 text-sm">{e}</span>)}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-lg">
          O2C transformation should fit your business — your systems, your teams, your data, and your controls.
        </p>
      </section>

      {/* Lead form */}
      <section id="assessment" className="container mx-auto px-4 sm:px-6 py-20 scroll-mt-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-8">
            <H2>Book an O2C Transformation scoping call</H2>
            <p className="mt-3 text-muted-foreground">Building an application instead? <OtherServiceLink service={APPS_SERVICE} /></p>
            <p className="mt-2 text-muted-foreground">
              Just want to use the Revenue Intelligence platform? <Link to="/signup" className="text-primary underline">Start free</Link> — no form needed.
            </p>
          </div>
          <O2CLeadForm defaultLookingFor={O2C_SERVICE.lookingFor} packages={O2C_SERVICE.packages} selectedPackageId={selectedPackage?.id} />
        </div>
      </section>

      <PlatformReminder />
      <O2CFinalCTA />
    </MarketingLayout>
  );
}
