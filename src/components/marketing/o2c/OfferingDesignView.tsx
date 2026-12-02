import { ArrowRight, FileText, ShieldCheck, Wallet, GitBranch, Users, CheckCircle2, Database, Workflow, PanelsTopLeft } from "lucide-react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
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
  const still = useReducedMotion() === true;

  // Variant labels are inherited from the hero panel so the diagram arrives as
  // the last step of the same cascade instead of animating on its own schedule.
  const container: Variants = {
    initial: {},
    animate: { transition: { staggerChildren: still ? 0 : 0.08, delayChildren: still ? 0 : 0.1 } },
    exit: { transition: { staggerChildren: 0, delayChildren: 0 } },
  };
  const caption: Variants = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: still ? 0.01 : 0.3, ease: "easeOut" } },
    exit: { opacity: 0, transition: { duration: still ? 0.01 : 0.15 } },
  };
  const stage: Variants = {
    initial: { opacity: 0, y: still ? 0 : 14 },
    animate: { opacity: 1, y: 0, transition: { duration: still ? 0.01 : 0.36, ease: "easeOut" } },
    exit: { opacity: 0, transition: { duration: still ? 0.01 : 0.16 } },
  };
  const connector: Variants = {
    initial: { opacity: 0, x: still ? 0 : -10 },
    animate: { opacity: 1, x: 0, transition: { duration: still ? 0.01 : 0.4, ease: "easeOut", delay: still ? 0 : 0.12 } },
    exit: { opacity: 0, transition: { duration: still ? 0.01 : 0.14 } },
  };

  return (
    <motion.figure
      aria-label={`${offering} operating view`}
      variants={container}
      className="mx-auto mt-6 max-w-5xl border-y border-border bg-muted/25 py-5 text-left sm:py-6"
    >
      <motion.figcaption variants={caption} className="mb-5 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
        <span className="text-xs font-semibold uppercase text-primary">{design.label}</span>
        <span className="text-xs text-muted-foreground">Illustrative operating view</span>
      </motion.figcaption>
      <div className="grid gap-5 px-4 sm:grid-cols-3 sm:gap-8 sm:px-6">
        {design.stages.map((stageItem, index) => {
          const Icon = stageItem.icon;
          return (
            <motion.div key={stageItem.title} variants={stage} className="offering-stage relative flex gap-3 sm:block">
              <div className={`offering-stage-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border sm:mb-3 ${index === 1 ? "border-primary/25 bg-primary/10 text-primary" : index === 2 ? "border-success/25 bg-success/10 text-success" : "border-border bg-card text-foreground"}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              {index < 2 && (
                <motion.div variants={connector} className="absolute right-0 top-3 hidden sm:block">
                  <ArrowRight className="h-4 w-4 text-muted-foreground/60" aria-hidden="true" />
                </motion.div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground">{offering === "platform" && index === 0 && audience !== "small-business" ? "Connected revenue data" : stageItem.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stageItem.detail}</p>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
                  {stageItem.tags.map(tag => <span key={tag} className="inline-flex items-center gap-1 text-xs text-foreground/80"><CheckCircle2 className="h-3 w-3 text-success" aria-hidden="true" />{tag}</span>)}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.figure>
  );
}
