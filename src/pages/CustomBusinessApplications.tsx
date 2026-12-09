import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import MarketingLayout from "@/components/layout/MarketingLayout";
import SEOHead from "@/components/seo/SEOHead";
import O2CLeadForm from "@/components/marketing/o2c/O2CLeadForm";
import { AppExamplesSection, BuildVsBuySection, TechAndSecuritySection } from "@/components/marketing/o2c/CustomAppSections";
import { PlatformReminder } from "@/components/marketing/o2c/O2CLandingSections";
import { APPS_SERVICE, O2C_SERVICE, findPackage } from "@/lib/consultingServices";
import { ServiceHero, ServiceSignals, ServicePackages, ServiceProcess, ServiceOutcomes, ServiceFAQ, OtherServiceLink } from "@/components/marketing/services/ServiceSections";

const journey = [
  { t: "Business Problem", d: "“We manage this in email and Excel.”" },
  { t: "Process Discovery", d: "How does the process actually work?" },
  { t: "RACI + Controls", d: "Who owns what and what approvals are required?" },
  { t: "Data + Systems", d: "Where does the information come from?" },
  { t: "Application Design", d: "What does the user need to see and do?" },
  { t: "Build", d: "Create the workflow and interface." },
  { t: "Deploy", d: "Launch into the client's environment." },
  { t: "Optimize", d: "Improve using real operational feedback." },
];

const billingRows = [
  { c: "Northwind Labs", o: "SO-1042", po: "Received", appr: "Approved", ex: "—", owner: "Billing Ops", s: "Ready to Bill" },
  { c: "Acme Health", o: "SO-1047", po: "Missing", appr: "Approved", ex: "No customer PO", owner: "Sales Ops", s: "Blocked" },
  { c: "Globex Retail", o: "SO-1051", po: "Received", appr: "Pending Finance", ex: "Non-standard terms", owner: "Controller", s: "At Risk" },
  { c: "Initech", o: "SO-1055", po: "Received", appr: "Approved", ex: "Incomplete contract data", owner: "Deal Desk", s: "Blocked" },
];
const billingStatus: Record<string, string> = {
  "Ready to Bill": "bg-accent/15 text-accent",
  "At Risk": "bg-primary/15 text-primary",
  Blocked: "bg-destructive/15 text-destructive",
};

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">{children}</h2>
);

export default function CustomBusinessApplications() {
  const { hash, search } = useLocation();
  const selectedPackage = findPackage(APPS_SERVICE, new URLSearchParams(search).get("package"));
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [hash, search]);

  return (
    <MarketingLayout>
      <SEOHead
        title="Custom Business Applications | Recouply.ai"
        description="Purpose-built finance and operations applications for workflows your existing software doesn't fit — from use-case discovery to launch and iteration."
        canonical="https://recouply.ai/custom-business-applications"
      />
      <ServiceHero service={APPS_SERVICE} eyebrow="Custom Business Applications" title="Build What Your Business Actually Needs" />
      <ServiceSignals service={APPS_SERVICE} />
      <ServicePackages service={APPS_SERVICE} />
      <ServiceProcess service={APPS_SERVICE} />
      {/* From use case to application */}
      <section className="container mx-auto px-4 sm:px-6 py-20">
        <H2>Turn a Business Problem Into a Working Application</H2>
        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
          {journey.map((j, i) => (
            <li key={j.t} className="relative rounded-xl border border-border bg-card p-4">
              <div className="text-xs font-mono text-primary">0{i + 1}</div>
              <div className="mt-2 text-sm font-semibold">{j.t}</div>
              <div className="mt-1 text-xs text-muted-foreground">{j.d}</div>
              {i < journey.length - 1 && <ArrowRight className="hidden xl:block absolute -right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary bg-background rounded-full" />}
            </li>
          ))}
        </ol>
      </section>

      {/* Example: Billing Readiness */}
      <section className="container mx-auto px-4 sm:px-6 pb-20">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-10">
          <div className="text-xs text-muted-foreground">Illustrative example</div>
          <H2>Example: Billing Readiness Control Center</H2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            Sales closes a deal, but Finance does not have everything required to invoice. Data is spread across Salesforce,
            contracts, email, ERP, spreadsheets, customer POs, and the billing system. A custom workspace brings it together.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 max-w-md">
            {[["Ready to Bill", 31], ["At Risk", 8], ["Blocked", 12]].map(([k, v]) => (
              <div key={k} className={`rounded-lg p-3 text-center ${billingStatus[k as string]}`}>
                <div className="text-2xl font-semibold">{v}</div>
                <div className="text-xs font-medium">{k}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead><tr className="text-left text-muted-foreground border-b border-border">
                {["Customer", "Order", "PO Status", "Approval", "Exception", "Owner", "Invoice Readiness"].map((h) => <th key={h} className="py-2 pr-3 font-medium">{h}</th>)}
              </tr></thead>
              <tbody>
                {billingRows.map((r) => (
                  <tr key={r.o} className="border-b border-border/50 last:border-0">
                    <td className="py-2.5 pr-3 font-medium">{r.c}</td><td className="pr-3">{r.o}</td><td className="pr-3">{r.po}</td>
                    <td className="pr-3">{r.appr}</td><td className="pr-3">{r.ex}</td><td className="pr-3">{r.owner}</td>
                    <td><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${billingStatus[r.s]}`}>{r.s}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm flex gap-2">
            <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <span>12 orders are currently blocked from billing. Seven are missing customer purchase orders, three require Finance approval, and two have incomplete contract data.</span>
          </div>
        </div>
      </section>

      <AppExamplesSection />
      <BuildVsBuySection />
      <TechAndSecuritySection />
      <div className="pt-20" />
      <ServiceOutcomes service={APPS_SERVICE} />
      <ServiceFAQ service={APPS_SERVICE} />

      <section id="scoping-call" className="container mx-auto px-4 sm:px-6 py-20 scroll-mt-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-8">
            <H2>Book a Custom Applications scoping call</H2>
            <p className="mt-3 text-muted-foreground">Redesigning a whole process instead? <OtherServiceLink service={O2C_SERVICE} /></p>
          </div>
          <O2CLeadForm defaultLookingFor={APPS_SERVICE.lookingFor} packages={APPS_SERVICE.packages} selectedPackageId={selectedPackage?.id} />
        </div>
      </section>
      <PlatformReminder />
    </MarketingLayout>
  );
}
