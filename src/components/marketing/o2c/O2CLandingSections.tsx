import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LogIn, MessageSquare, Layers, Workflow, CheckCircle2, Sparkles, Boxes, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import StripeLogo from "@/components/brand/StripeLogo";
import QuickBooksLogo from "@/components/brand/QuickBooksLogo";
import { PlatformAudienceSelector } from "./PlatformAudienceSelector";
import { PLATFORM_AUDIENCES, HERO_ROTATION_MS, nextOffering, type PlatformAudience } from "./platformAudience";

export const O2C_DOMAINS = [
  "Quote-to-Cash", "Deal Desk", "Contracts", "Order Management", "Billing",
  "Collections", "Cash Application", "Revenue", "Renewals",
];

const HOME_OFFERINGS = [
  {
    id: "platform",
    label: "Recouply.ai Platform",
    eyebrow: "The Order to Cash Operating Model · Platform-as-a-Service",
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
    summary: "Improve collections today, then redesign the workflows, controls, systems, and data that power Order-to-Cash across your organization.",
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
    summary: "Not every business problem needs another software platform. Recouply designs and builds purpose-built applications around your workflows, data, controls, and approvals — connected to the systems you already use.",
    primaryLabel: "Build a Custom Application",
    primaryHref: "/o2c-transformation#custom-applications",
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
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isInView, setIsInView] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const profile = PLATFORM_AUDIENCES[audience];
  const baseOffering = HOME_OFFERINGS[activeOffering];
  const offering = baseOffering.id === "platform"
    ? { ...baseOffering, title: profile.title, highlight: profile.highlight, summary: profile.summary, chips: profile.features }
    : baseOffering;

  useEffect(() => {
    const updateVisibility = () => setIsVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.15 });
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || isHovered || isFocused || !isVisible || !isInView || prefersReducedMotion) return;
    const timeout = window.setTimeout(() => {
      setActiveOffering(current => nextOffering(current, 1, HOME_OFFERINGS.length));
    }, HERO_ROTATION_MS);
    return () => window.clearTimeout(timeout);
  }, [activeOffering, audience, isPlaying, isHovered, isFocused, isVisible, isInView, prefersReducedMotion]);

  const selectOffering = (index: number) => {
    setIsPlaying(false);
    setActiveOffering(index);
  };
  const selectAudience = (value: PlatformAudience) => {
    setIsPlaying(false);
    onAudienceChange(value);
  };

  const highlightStart = offering.title.indexOf(offering.highlight);
  const titleStart = offering.title.slice(0, highlightStart);
  const titleEnd = offering.title.slice(highlightStart + offering.highlight.length);

  return (
    <section
      ref={sectionRef}
      aria-label="Recouply.ai offerings"
      className="relative overflow-hidden border-b border-border/80 bg-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
      }}
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-48 left-1/2 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[120px]" />
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      </div>
      <div className="container relative mx-auto px-4 py-12 text-center sm:px-6 sm:py-16 lg:py-20">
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
                className={`gap-2 rounded-md px-3 sm:px-4 text-xs sm:text-sm font-medium transition-all ${
                  activeOffering === index
                    ? "bg-card text-foreground shadow-sm border border-border/70 hover:bg-card"
                    : "text-muted-foreground hover:text-foreground hover:bg-transparent"
                }`}
                onClick={() => selectOffering(index)}
              >
                <Icon className={`h-3.5 w-3.5 ${activeOffering === index ? "text-primary" : ""}`} />
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{SHORT_LABELS[index]}</span>
              </Button>
            );
          })}
        </div>

        <div id="offering-panel" role="tabpanel" aria-labelledby={`offering-tab-${offering.id}`}
          className="relative mx-auto min-h-[460px] max-w-4xl sm:min-h-[470px]" aria-live={isPlaying ? "off" : "polite"}>
          {offering.id === "platform" && (
            <div className="mb-5">
              <PlatformAudienceSelector value={audience} onChange={selectAudience} label="Platform business size" />
            </div>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${offering.id}-${audience}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.35, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {offering.eyebrow}
              </div>
              <h1 className="mx-auto mt-4 max-w-4xl font-display text-4xl font-bold tracking-tight leading-[1.06] text-foreground sm:text-6xl lg:text-[64px]">
                {titleStart}
                <span className="text-primary">{offering.highlight}</span>
                {titleEnd}
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {offering.summary}
              </p>
              {"showDirectIntegrations" in offering && offering.showDirectIntegrations && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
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

                </div>
              )}
              {"chips" in offering && (
                <div className="mt-7 flex flex-wrap justify-center gap-2">
                  {offering.chips.map((chip) => (
                    <span key={chip} className="rounded-md border border-border/80 bg-background px-3 py-1 text-xs font-medium text-foreground/80">
                      {chip}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-9 flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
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
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3" aria-label="Offering playback">
          <Button type="button" variant="ghost" size="icon" aria-label="Previous offering" title="Previous offering"
            onClick={() => selectOffering(nextOffering(activeOffering, -1, HOME_OFFERINGS.length))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="w-12 text-sm tabular-nums text-muted-foreground">{activeOffering + 1} / {HOME_OFFERINGS.length}</span>
          <Button type="button" variant="ghost" size="icon" aria-label="Next offering" title="Next offering"
            onClick={() => selectOffering(nextOffering(activeOffering, 1, HOME_OFFERINGS.length))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button type="button" variant="outline" size="icon" aria-label={isPlaying && !prefersReducedMotion ? "Pause slideshow" : "Play slideshow"}
            title={prefersReducedMotion ? "Automatic playback disabled by reduced motion preference" : isPlaying ? "Pause slideshow" : "Play slideshow"}
            disabled={Boolean(prefersReducedMotion)} onClick={() => setIsPlaying(current => !current)}>
            {isPlaying && !prefersReducedMotion ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </section>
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
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">Direct Stripe &amp; QuickBooks integration · AI Collections &amp; Risk Intelligence · Built for Small Business and Enterprise O2C.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to="/signup">Start Free <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/o2c-transformation#assessment">Discuss O2C Transformation</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/o2c-transformation#custom-applications">Build a Custom Application</Link></Button>
        </div>
      </div>
    </section>
  );
}
