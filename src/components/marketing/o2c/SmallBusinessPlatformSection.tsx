import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import StripeLogo from "@/components/brand/StripeLogo";
import QuickBooksLogo from "@/components/brand/QuickBooksLogo";
import { PlatformAudienceSelector } from "./PlatformAudienceSelector";
import { PLATFORM_AUDIENCES, type PlatformAudience } from "./platformAudience";

const VALUE_PILLARS = [
  {
    icon: TrendingUp,
    title: "Offer Credit Terms & Win Bigger Deals",
    description:
      "Stop losing B2B customers who expect Net 15, Net 30, or Net 60 terms. Extend invoice credit with confidence to unlock larger orders and repeat revenue.",
    bullets: [
      "Approve credit terms backed by real-time risk intelligence",
      "Give customers a branded self-service payment portal",
      "Offer structured payment plans when buyers need flexibility",
    ],
  },
  {
    icon: ShieldCheck,
    title: "End-to-End Collections & Risk on Autopilot",
    description:
      "Recouply.ai runs your entire receivables operation — from polite pre-due reminders to risk alerts and inbound reply handling — with shared visibility for your finance team.",
    bullets: [
      "Continuous collectability & credit-risk scoring per customer",
      "Automated, on-brand follow-ups across every aging bucket",
      "AI reads customer replies, tracks promises to pay, and flags disputes",
    ],
  },
  {
    icon: RefreshCw,
    title: "Direct Stripe & QuickBooks Receivables Control",
    description:
      "Connect Stripe and QuickBooks directly in minutes. Every invoice, balance, credit, and payment stays synchronized so you always see what is owed and what is at risk.",
    bullets: [
      "Stripe & QuickBooks invoice and payment visibility",
      "Automatic reconciliation — follow-ups stop the moment an invoice is paid",
      "Full visibility across open AR, aging buckets, and expected cash flow",
    ],
  },
];

const FLOW_STEPS = [
  {
    step: "01",
    label: "Connect Stripe or QuickBooks",
    detail: "Sync customers, invoices, and payments in minutes — no engineering required.",
  },
  {
    step: "02",
    label: "Offer Customer Credit Terms",
    detail: "Extend Net 30/60 terms to close more deals while Recouply monitors account risk.",
  },
  {
    step: "03",
    label: "AI Manages Collections & Cash",
    detail: "Automated reminders, reply intelligence, and payment tracking bring cash in on time.",
  },
];

export function SmallBusinessPlatformSection({ audience, onAudienceChange }: {
  audience: PlatformAudience;
  onAudienceChange: (audience: PlatformAudience) => void;
}) {
  const profile = PLATFORM_AUDIENCES[audience];
  return (
    <section id="recouply-platform" aria-label="Recouply.ai Platform details" className="border-b border-border/80 bg-muted/25 scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6 py-14 lg:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            <Zap className="h-3.5 w-3.5" />
            Recouply.ai Platform
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[42px] leading-[1.1]">
            {profile.sectionTitle}
          </h2>
          {profile.tagline && (
            <p className="mt-3 text-lg font-semibold text-primary sm:text-xl">{profile.tagline}</p>
          )}
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {profile.sectionSummary}
          </p>
        </div>

        <div className="mt-6">
          <PlatformAudienceSelector value={audience} onChange={onAudienceChange} label="Platform details business size" />
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">{profile.focus}</p>
        </div>

        {/* Direct Stripe + QuickBooks control bar */}
        <div className="mx-auto mt-8 max-w-5xl rounded-2xl border border-primary/25 bg-card p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-background px-4 py-2.5">
                <StripeLogo className="h-5 w-auto text-primary" />
                <span className="text-xs font-medium text-muted-foreground">Direct Sync</span>
              </div>
              <div className="inline-flex items-center gap-2.5 rounded-xl border border-border bg-background px-4 py-2.5">
                <QuickBooksLogo className="h-5 w-5 text-success" />
                <span className="text-sm font-semibold text-foreground">QuickBooks</span>
                <span className="text-xs font-medium text-muted-foreground">Direct Sync</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground lg:max-w-md lg:text-right">
              Keep issuing invoices in Stripe or QuickBooks. Recouply.ai automatically orchestrates
              risk scoring, customer outreach, and receivables tracking around them.
            </p>
          </div>

          <div className="mt-6 grid gap-4 border-t border-border/70 pt-6 md:grid-cols-3">
            {(audience === "small-business" ? FLOW_STEPS : [
              { step: "01", label: "Connect Your Revenue Data", detail: "Bring customers, invoices, contracts, and payments into shared account context." },
              { step: "02", label: "Coordinate Workflows & Ownership", detail: "Align team tasks, outreach approvals, and follow-ups around customer risk." },
              { step: "03", label: "Monitor Revenue & Cash Flow", detail: "Track aging, payment activity, and revenue exposure from one operating view." },
            ]).map((item) => (
              <div key={item.step} className="flex items-start gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 font-mono text-xs font-semibold text-primary">
                  {item.step}
                </span>
                <div>
                  <div className="text-sm font-semibold text-foreground">{item.label}</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {profile.features.map(feature => <li key={feature} className="flex items-center gap-2 text-sm font-medium text-foreground"><CheckCircle2 className="h-4 w-4 shrink-0 text-success" />{feature}</li>)}
        </ul>

        {/* Shared platform capabilities */}
        <div className="mt-7 grid gap-5 lg:grid-cols-3">
          {VALUE_PILLARS.map((pillar) => (
            <div key={pillar.title} className="enterprise-card flex flex-col p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                <pillar.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">{pillar.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-foreground/85">
                {pillar.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Self-serve SaaS CTA bar */}
        <div className="mt-7 flex flex-col items-center justify-between gap-4 rounded-xl border border-border bg-card px-6 py-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <div className="text-sm font-semibold text-foreground">
              Self-serve Platform-as-a-Service — live in minutes, built to scale with your business.
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Start with a 7-day free trial. Transparent plans starting at $49/month with no long-term contracts.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Button asChild size="default">
              <Link to="/signup">
                Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="default" variant="outline">
              <Link to={audience === "small-business" ? "/solutions/small-businesses" : "/o2c-transformation#assessment"}>{audience === "small-business" ? "Small Business Overview" : "Talk to Us"}</Link>
            </Button>
            <Button asChild size="default" variant="ghost">
              <Link to="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}