import { Link } from "react-router-dom";
import { Layers, Workflow, Boxes, ArrowRight } from "lucide-react";
import MarketingLayout from "@/components/layout/MarketingLayout";
import SEOHead from "@/components/seo/SEOHead";
import { Button } from "@/components/ui/button";
import { O2C_SERVICE, APPS_SERVICE } from "@/lib/consultingServices";
import SmallBusinessSetup from "@/components/marketing/services/SmallBusinessSetup";

const offers = [
  { icon: Layers, tag: "Platform", name: "Recouply.ai Revenue Intelligence", text: "Self-serve AI Revenue Intelligence for invoices, customer risk and payments. Signing up is free; pre-purchase credits for AI features.", href: "/pricing", cta: "See plans", list: ["Automated invoice follow-up", "Customer credit and risk signals", "Stripe and QuickBooks reconciliation"] },
  { icon: Workflow, tag: "Consulting", name: O2C_SERVICE.name, text: O2C_SERVICE.promise, href: O2C_SERVICE.path, cta: "Explore O2C Transformation", list: O2C_SERVICE.packages.map((p) => p.name) },
  { icon: Boxes, tag: "Consulting", name: APPS_SERVICE.name, text: APPS_SERVICE.promise, href: APPS_SERVICE.path, cta: "Explore Custom Applications", list: APPS_SERVICE.packages.map((p) => p.name) },
];

export default function Services() {
  return (
    <MarketingLayout>
      <SEOHead
        title="Revenue Intelligence & O2C Services | Recouply.ai"
        description="AI Revenue Intelligence, small-business Stripe and QuickBooks setup starting at $999, O2C Transformation and Custom Business Applications."
        canonical="https://recouply.ai/services"
      />
      <section className="container mx-auto px-4 sm:px-6 py-20 sm:py-24">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Services</div>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl sm:text-5xl font-bold tracking-tight">The Order to Cash Operating Model</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">Use the platform on its own, or work with us to redesign your process and build the applications your teams need.</p>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {offers.map((o) => (
            <div key={o.name} className="flex flex-col rounded-2xl border border-border bg-card p-7">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary"><o.icon className="h-4 w-4" />{o.tag}</div>
              <h2 className="mt-3 text-xl font-semibold">{o.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{o.text}</p>
              <ul className="mt-5 mb-8 space-y-1.5 text-sm">{o.list.map((x) => <li key={x}>• {x}</li>)}</ul>
              <Button asChild variant="outline" className="mt-auto"><Link to={o.href}>{o.cta} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            </div>
          ))}
        </div>
      </section>
      <SmallBusinessSetup />
    </MarketingLayout>
  );
}
