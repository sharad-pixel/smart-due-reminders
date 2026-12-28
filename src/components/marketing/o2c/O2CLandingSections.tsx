import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LogIn, MessageSquare, Layers, Workflow, CheckCircle2, Sparkles, Boxes, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import StripeLogo from "@/components/brand/StripeLogo";
import QuickBooksLogo from "@/components/brand/QuickBooksLogo";
import { PlatformAudienceSelector } from "./PlatformAudienceSelector";
import { OfferingDesignView } from "./OfferingDesignView";
import { BUSINESS_IMAGERY } from "./businessImagery";
import { PLATFORM_AUDIENCES, HERO_NAVIGATION_MODE, nextOffering, type PlatformAudience } from "./platformAudience";

export const O2C_DOMAINS = [
  "Quote-to-Cash", "Deal Desk", "Contracts", "Order Management", "Billing",
  "Collections", "Cash Application", "Revenue", "Renewals",
];

const HOME_OFFERINGS = [
  {
    id: "platform",
    label: "Recouply.ai Platform",
    eyebrow: "AI Revenue Intelligence · The Order to Cash Operating Model",
    title: "Offer Credit Terms. Grow Revenue. Let AI Manage Collections & Risk.",
    highlight: "Grow Revenue.",
    summary: "Increase your small business revenue by offering customer credit terms without the risk or manual chasing. Recouply.ai manages your entire collections and credit-risk operation — directly integrated with Stripe and QuickBooks for seamless control over your receivables.",
    primaryLabel: "Start Free",
    primaryHref: "/signup",
    secondaryLabel: "View Plans & Pricing",
    secondaryHref: "/pricing",
    tertiaryLabel: "Sign In",
    tertiaryHref: "/login",
    tertiaryIcon: "login",
    icon: Sparkles,
    showDirectIntegrations: true,
    chips: [
      "Offer Credit Terms Safely",
      "Direct Stripe & QuickBooks Sync",
      "Automated Collections",
      "AI Credit & Risk Control",
      "Revenue Intelligence",
      "Customer Payment Portal",
    ],
  },
  {
    id: "transformation",
    label: "O2C Transformation",
    eyebrow: "O2C Transformation Services",
    title: "Transform the Entire Revenue Lifecycle",
    highlight: "Revenue Lifecycle",
    summary: "Turn Revenue Intelligence into action. Redesign the workflows, controls, systems, and data that connect quote-to-cash, collections, and revenue operations across your organization.",
    primaryLabel: "Explore O2C Transformation",
    primaryHref: "/o2c-transformation",
    secondaryLabel: "Request an Assessment",
    secondaryHref: "/o2c-transformation#assessment",
    tertiaryLabel: "Talk to Us",
    tertiaryHref: "/o2c-transformation#assessment",
    tertiaryIcon: "message",
    icon: Workflow,
  },
  {
    id: "apps",
    label: "Custom Applications",
    eyebrow: "Custom Business Applications",
    title: "Build What Your Business Actually Needs",
    highlight: "Actually Needs",
    summary: "Build Revenue Intelligence into the way you work. Recouply designs purpose-built applications around your workflows, data, controls, and approvals — complementing the systems you already use.",
    primaryLabel: "Build a Custom Application",
    primaryHref: "/custom-business-applications",
    secondaryLabel: "Start Free",
    secondaryHref: "/signup",
    tertiaryLabel: "Discuss Your Use Case",
    tertiaryHref: "/o2c-transformation#assessment",
    tertiaryIcon: "message",
    icon: Boxes,
  },
] as const;

const SHORT_LABELS = ["Platform", "O2C", "Apps"];

export function O2CHomeHero({ audience, onAudienceChange }: {
  audience: PlatformAudience;
  onAudienceChange: (audience: PlatformAudience) => void;
}) {
  const [activeOffering, setActiveOffering] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const still = prefersReducedMotion === true;
  const tabIndicatorId = useId();
  const panelVariants: Variants = {
    initial: { opacity: 0, y: still ? 0 : 12 },
    animate: { opacity: 1, y: 0, transition: { duration: still ? 0.01 : 0.32, ease: "easeOut", staggerChildren: still ? 0 : 0.055, delayChildren: still ? 0 : 0.04 } },
    exit: { opacity: 0, y: still ? 0 : -10, transition: { duration: still ? 0.01 : 0.22, staggerChildren: 0, delayChildren: 0 } },
  };
  const itemVariants: Variants = {
    initial: { opacity: 0, y: still ? 0 : 10 },
    animate: { opacity: 1, y: 0, transition: { duration: still ? 0.01 : 0.32, ease: "easeOut" } },
    exit: { opacity: 0, transition: { duration: still ? 0.01 : 0.15 } },
  };
  const profile = PLATFORM_AUDIENCES[audience];
  const baseOffering = HOME_OFFERINGS[activeOffering];
  const offering = baseOffering.id === "platform"
    ? { ...baseOffering, title: profile.title, highlight: profile.highlight, summary: profile.summary, chips: profile.features }
    : baseOffering;

  const selectOffering = (index: number) => setActiveOffering(index);
  const selectAudience = onAudienceChange;

  const highlightStart = offering.title.indexOf(offering.highlight);
  const titleStart = offering.title.slice(0, highlightStart);
  const titleEnd = offering.title.slice(highlightStart + offering.highlight.length);

  return (
    <>
    <section
      aria-label="Recouply.ai offerings"
      data-navigation={HERO_NAVIGATION_MODE}
      className="relative overflow-hidden border-b border-border/80 bg-card"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {HOME_OFFERINGS.map((item, index) => (
          <motion.img key={item.id} src={BUSINESS_IMAGERY[item.id].hero} alt=""
            width={2752} height={1536} decoding="async" fetchPriority={index === 0 ? "high" : "low"}
            className="absolute inset-0 h-full w-full object-cover object-[72%_center] lg:object-right"
            initial={false} animate={{ opacity: offering.id === item.id ? 1 : 0 }}
            transition={{ duration: still ? 0 : 0.45 }} />
        ))}
        <div className="business-photo-wash absolute inset-0" />
      </div>
      <div className="container relative z-10 mx-auto px-4 py-8 text-center sm:px-6 sm:py-10 lg:text-left">
        <div className="mx-auto mb-6 inline-flex rounded-lg border border-border bg-muted/70 p-1" role="tablist" aria-label="Recouply offerings"
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const index = event.key === "Home" ? 0 : event.key === "End" ? HOME_OFFERINGS.length - 1
              : nextOffering(activeOffering, event.key === "ArrowRight" ? 1 : -1, HOME_OFFERINGS.length);
            selectOffering(index);
            event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
          }}>
          {HOME_OFFERINGS.map((item, index) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                type="button"
                role="tab"
                id={`offering-tab-${item.id}`}
                aria-label={item.label}
                aria-controls="offering-panel"
                tabIndex={activeOffering === index ? 0 : -1}
                aria-selected={activeOffering === index}
                variant="ghost"
                size="sm"
                className={`relative rounded-md px-3 sm:px-4 text-xs sm:text-sm font-medium transition-colors ${
                  activeOffering === index
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-transparent"
                }`}
                onClick={() => selectOffering(index)}
              >
                {activeOffering === index && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={tabIndicatorId}
                    className="absolute inset-0 rounded-md border border-border/70 bg-card shadow-sm"
                    transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Icon className={`h-3.5 w-3.5 ${activeOffering === index ? "text-primary" : ""}`} />
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{SHORT_LABELS[index]}</span>
                </span>
              </Button>
            );
          })}
        </div>

        <div id="offering-panel" role="tabpanel" aria-labelledby={`offering-tab-${offering.id}`}
          className="relative max-w-2xl mx-auto lg:mx-0" aria-live="polite">
          {offering.id === "platform" && (
            <div className="mb-5">
              <PlatformAudienceSelector value={audience} onChange={selectAudience} label="Platform business size" />
            </div>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${offering.id}-${audience}`}
              variants={panelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {baseOffering.id === "platform" && profile.tagline ? profile.tagline : offering.eyebrow}
              </motion.div>
              <motion.h1 variants={itemVariants} className="mt-4 font-display text-4xl font-bold leading-[1.08] text-foreground sm:text-5xl lg:text-[48px]">
                {titleStart}
                <span className="text-primary">{offering.highlight}</span>
                {titleEnd}
              </motion.h1>
              <motion.p variants={itemVariants} className="mt-4 max-w-xl text-base leading-relaxed text-foreground/80 sm:text-lg">
                {offering.summary}
              </motion.p>
              {"showDirectIntegrations" in offering && offering.showDirectIntegrations && (
                <motion.div variants={itemVariants} className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Direct integration with
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm">
                    <StripeLogo className="h-4 w-auto text-primary" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm">
                    <QuickBooksLogo className="h-4 w-4 text-success" />
                    <span>QuickBooks</span>
                  </span>

                </motion.div>
              )}
              <motion.div variants={itemVariants} className="mt-6 flex flex-col flex-wrap justify-center gap-3 sm:flex-row lg:justify-start">
                <Button asChild size="lg" className="px-7 text-sm font-semibold shadow-sm">
                  <Link to={offering.primaryHref}>{offering.primaryLabel} <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="px-7 text-sm font-semibold bg-card">
                  <Link to={offering.secondaryHref}>{offering.secondaryLabel}</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  <Link to={offering.tertiaryHref}>
                    {offering.tertiaryIcon === "message"
                      ? <MessageSquare className="mr-2 h-4 w-4" />
                      : <LogIn className="mr-2 h-4 w-4" />}
                    {offering.tertiaryLabel}
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3 lg:justify-start" aria-label="Offering playback">
          <Button type="button" variant="ghost" size="icon" aria-label="Previous offering" title="Previous offering"
            onClick={() => selectOffering(nextOffering(activeOffering, -1, HOME_OFFERINGS.length))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="w-12 text-sm tabular-nums text-muted-foreground">{activeOffering + 1} / {HOME_OFFERINGS.length}</span>
          <Button type="button" variant="ghost" size="icon" aria-label="Next offering" title="Next offering"
            onClick={() => selectOffering(nextOffering(activeOffering, 1, HOME_OFFERINGS.length))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
    <div className="border-b border-border/80 bg-card px-4 sm:px-6">
      <motion.div key={`design-${offering.id}-${audience}`} initial="initial" animate="animate">
        <OfferingDesignView offering={offering.id} audience={audience} />
      </motion.div>
    </div>
    </>
  );
}

export function ChoosePathSection() {
  const platform = [
    "Revenue intelligence dashboards", "Collections automation", "AI-assisted outreach",
    "Risk & ECL scoring", "Aging management", "Cash-flow forecasting",
    "Customer payment portal", "Invoice tracking", "Payment plans & reconciliation",
    "ERP, CRM & billing integrations", "Team assignments & workflows", "Multi-currency reporting",
  ];
  return (
    <section className="container mx-auto px-4 sm:px-6 py-20">
      <h2 className="text-center text-3xl sm:text-4xl font-semibold tracking-tight">Choose how you use Recouply</h2>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-8 flex flex-col">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary"><Layers className="h-4 w-4" /> Recouply Platform</div>
          <h3 className="mt-3 text-2xl font-semibold">Revenue Intelligence, Built on Collections Automation</h3>
          <p className="mt-3 text-muted-foreground">
            Go beyond collections workflows: prioritize receivables with risk scoring, forecast cash flow,
            automate outreach, and give finance teams a single, intelligent view of every dollar outstanding.
          </p>
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            {platform.map((p) => (
              <li key={p} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0" />{p}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3 mt-auto pt-8">
            <Button asChild><Link to="/signup">Start Free</Link></Button>
            <Button asChild variant="outline"><Link to="/login">Sign In</Link></Button>
          </div>
        </div>
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-8 flex flex-col">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary"><Workflow className="h-4 w-4" /> O2C Transformation</div>
          <h3 className="mt-3 text-2xl font-semibold">Transform the Entire Revenue Lifecycle</h3>
          <p className="mt-3 text-muted-foreground">
            For organizations with broader Order-to-Cash transformation needs, Recouply can design and deploy
            customized workflows around existing systems, processes, controls, and data.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {O2C_DOMAINS.map((d) => (
              <span key={d} className="rounded-full border border-border bg-background px-3 py-1 text-xs">{d}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-auto pt-8">
            <Button asChild><Link to="/o2c-transformation">Explore O2C Transformation</Link></Button>
            <Button asChild variant="outline"><Link to="/o2c-transformation#assessment">Request an Assessment</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlatformReminder() {
  return (
    <section className="container mx-auto px-4 sm:px-6 py-16">
      <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">Ready to Take Seamless Control of Your Receivables?</h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Start with the Recouply.ai Platform-as-a-Service today. Offer customer credit terms to grow revenue,
          connect Stripe or QuickBooks in minutes, and let AI manage your collections, risk scoring, and payment portal.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to="/signup">Start Free Trial</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/pricing">View Pricing</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/login">Login</Link></Button>
        </div>
      </div>
    </section>
  );
}

export function O2CFinalCTA() {
  return (
    <section className="dark relative overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/25 blur-[160px]" />
      <div className="container relative mx-auto px-6 py-16 sm:py-20 text-center">
        <h2 className="mx-auto max-w-4xl text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05]">
          Offer Credit Terms With Confidence.{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Grow Your Business Faster.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">AI Revenue Intelligence · Direct Stripe &amp; QuickBooks integration · Collections, credit risk, and cash-flow visibility for small businesses and enterprise finance teams.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to="/signup">Start Free <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/o2c-transformation#assessment">Discuss O2C Transformation</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/custom-business-applications">Build a Custom Application</Link></Button>
        </div>
      </div>
    </section>
  );
}
