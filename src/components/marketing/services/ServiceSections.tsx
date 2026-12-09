import { Link } from "react-router-dom";
import { CheckCircle2, AlertCircle, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { ConsultingService } from "@/lib/consultingServices";

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">{children}</h2>
);

export const packageHref = (s: ConsultingService, packageId?: string) =>
  `${s.path}${packageId ? `?package=${packageId}` : ""}#${s.formAnchor}`;

export function ServiceHero({ service, eyebrow, title }: { service: ConsultingService; eyebrow: string; title: string }) {
  return (
    <section className="relative overflow-hidden border-b border-border/80 bg-card">
      <div className="pointer-events-none absolute -top-48 left-1/2 h-[440px] w-[800px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[120px]" />
      <div className="container relative mx-auto px-4 sm:px-6 py-20 sm:py-24 text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</div>
        <h1 className="mx-auto mt-4 max-w-4xl font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-foreground">{title}</h1>
        <p className="mx-auto mt-5 max-w-3xl text-lg sm:text-xl text-foreground/85">{service.promise}</p>
        <p className="mx-auto mt-3.5 max-w-2xl text-sm sm:text-base text-muted-foreground">{service.audience}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link to={packageHref(service)}>Book a scoping call</Link></Button>
          <Button asChild size="lg" variant="outline"><a href="#packages">See packages</a></Button>
        </div>
      </div>
    </section>
  );
}

export function ServiceSignals({ service }: { service: ConsultingService }) {
  return (
    <section className="container mx-auto px-4 sm:px-6 py-20">
      <H2>Signs you need {service.name}</H2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {service.signals.map((s) => (
          <li key={s} className="flex gap-3 rounded-xl border border-border bg-card p-5 text-sm">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-primary" />{s}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ServicePackages({ service }: { service: ConsultingService }) {
  return (
    <section id="packages" className="border-y border-border/60 bg-muted/30 scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-6 py-20">
        <H2>Packages</H2>
        <p className="mt-3 max-w-2xl text-muted-foreground">Each package has a fixed scope and clear deliverables. Pricing is agreed on a short scoping call.</p>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {service.packages.map((p, i) => (
            <div key={p.id} className={`flex flex-col rounded-2xl border bg-card p-7 ${i === 0 ? "border-primary/40 border-t-2 border-t-primary" : "border-border"}`}>
              <div className="text-xs font-mono text-primary">0{i + 1}</div>
              <h3 className="mt-2 text-xl font-semibold">{p.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.purpose}</p>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-foreground/80"><Clock className="h-3.5 w-3.5" />{p.duration}</div>
              <div className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">What's included</div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {p.includes.map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-primary" />{x}</li>)}
              </ul>
              <div className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">What you receive</div>
              <ul className="mt-2 mb-8 space-y-1.5 text-sm">
                {p.deliverables.map((x) => <li key={x} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-accent" />{x}</li>)}
              </ul>
              <Button asChild variant={i === 0 ? "default" : "outline"} className="mt-auto">
                <Link to={packageHref(service, p.id)} aria-label={`Book a scoping call for ${p.name}`}>Book a scoping call</Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ServiceProcess({ service }: { service: ConsultingService }) {
  return (
    <section className="container mx-auto px-4 sm:px-6 py-20">
      <H2>How we work</H2>
      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {service.process.map((s, i) => (
          <li key={s.name} className="rounded-xl border border-border bg-card p-5">
            <div className="text-xs font-mono text-primary">0{i + 1}</div>
            <div className="mt-2 font-semibold">{s.name}</div>
            <div className="mt-3 text-xs font-semibold text-muted-foreground">Recouply</div>
            <div className="text-sm">{s.ours}</div>
            <div className="mt-2 text-xs font-semibold text-muted-foreground">Your team</div>
            <div className="text-sm">{s.yours}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ServiceOutcomes({ service }: { service: ConsultingService }) {
  return (
    <section className="container mx-auto px-4 sm:px-6 pb-20">
      <div className="rounded-2xl border border-primary/25 bg-primary/5 p-8 sm:p-12">
        <H2>What changes for your business</H2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
          {service.outcomes.map((o) => <li key={o} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-accent" />{o}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function ServiceFAQ({ service }: { service: ConsultingService }) {
  return (
    <section className="container mx-auto px-4 sm:px-6 pb-20">
      <div className="mx-auto max-w-3xl">
        <H2>Questions</H2>
        <Accordion type="single" collapsible className="mt-6">
          {service.faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function OtherServiceLink({ service }: { service: ConsultingService }) {
  return (
    <Link to={service.path} className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">
      Explore {service.name} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}
