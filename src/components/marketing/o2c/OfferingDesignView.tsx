import { ArrowRight, FileText, ShieldCheck, Wallet, GitBranch, Users, CheckCircle2, Database, Workflow, PanelsTopLeft } from "lucide-react";
import type { PlatformAudience } from "./platformAudience";

const DESIGNS = {
  platform: {
    label: "Revenue intelligence in motion",
    stages: [
      { icon: FileText, title: "Customer credit terms", detail: "Invoices · Contracts · Payment history", tags: ["Stripe", "QuickBooks"] },
      { icon: ShieldCheck, title: "Collections & risk", detail: "Account context · Outreach · Reply intelligence", tags: ["Risk signals", "Human approval"] },
      { icon: Wallet, title: "Receivables control", detail: "Payments · Aging · Cash-flow visibility", tags: ["Payment portal", "Shared visibility"] },
    ],
  },
  transformation: {
    label: "An operating model, not another silo",
    stages: [
      { icon: GitBranch, title: "Map the revenue lifecycle", detail: "Quote · Contract · Bill · Collect", tags: ["Process", "Systems"] },
      { icon: Users, title: "Align people & controls", detail: "Ownership · Decisions · Dependencies", tags: ["RACI", "RAID"] },
      { icon: CheckCircle2, title: "Shape the future state", detail: "Workstreams · Governance · Operating rhythm", tags: ["Finance", "Revenue operations"] },
    ],
  },
  apps: {
    label: "Your workflows. Your data. Your applications.",
    stages: [
      { icon: Database, title: "Your existing systems", detail: "ERP · Billing · Finance data · Spreadsheets", tags: ["Systems of record", "Connected data"] },
      { icon: Workflow, title: "Your workflow & controls", detail: "Rules · Reviews · Exceptions · Approvals", tags: ["Ownership", "Auditability"] },
      { icon: PanelsTopLeft, title: "A purpose-built application", detail: "Deal desk · Billing readiness · Finance operations", tags: ["Focused workspace", "Your operating model"] },
    ],
  },
};

export function OfferingDesignView({ offering, audience }: { offering: keyof typeof DESIGNS; audience: PlatformAudience }) {
  const design = DESIGNS[offering];
  return (
    <figure aria-label={`${offering} operating view`} className="mx-auto mt-6 max-w-5xl border-y border-border bg-muted/25 py-5 text-left sm:py-6">
      <figcaption className="mb-5 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
        <span className="text-xs font-semibold uppercase text-primary">{design.label}</span>
        <span className="text-xs text-muted-foreground">Illustrative operating view</span>
      </figcaption>
      <div className="grid gap-5 px-4 sm:grid-cols-3 sm:gap-8 sm:px-6">
        {design.stages.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <div key={stage.title} className="relative flex gap-3 sm:block">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border sm:mb-3 ${index === 1 ? "border-primary/25 bg-primary/10 text-primary" : index === 2 ? "border-success/25 bg-success/10 text-success" : "border-border bg-card text-foreground"}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              {index < 2 && <ArrowRight aria-hidden="true" className="absolute right-0 top-3 hidden h-4 w-4 text-muted-foreground/60 sm:block" />}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground">{offering === "platform" && index === 0 && audience !== "small-business" ? "Connected revenue data" : stage.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stage.detail}</p>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                  {stage.tags.map(tag => <span key={tag} className="inline-flex items-center gap-1 text-xs text-foreground/80"><CheckCircle2 className="h-3 w-3 text-success" aria-hidden="true" />{tag}</span>)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}