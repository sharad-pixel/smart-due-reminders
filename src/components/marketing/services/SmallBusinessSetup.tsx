import { Link } from "react-router-dom";
import { ArrowRight, Check, PlugZap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SMALL_BUSINESS_SETUP } from "@/lib/consultingServices";
import { SMALL_BUSINESS_BRAND_LINE } from "@/components/marketing/o2c/platformAudience";

export default function SmallBusinessSetup() {
  const service = SMALL_BUSINESS_SETUP;
  return (
    <section id="small-business-setup" className="border-y border-border bg-muted/30 py-14 sm:py-16">
      <div className="container mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-primary"><PlugZap className="h-5 w-5" /> {SMALL_BUSINESS_BRAND_LINE}</div>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{service.name}</h2>
          <p className="mt-4 max-w-xl text-muted-foreground">{service.description}</p>
          <p className="mt-6 text-sm text-muted-foreground">Starting at <span className="ml-1 text-3xl font-bold text-foreground">{new Intl.NumberFormat("en-US", { style: "currency", currency: service.currency, maximumFractionDigits: 0 }).format(service.startingPrice)}</span> <span className="ml-1">USD</span></p>
          <Button asChild className="mt-6 gap-2"><Link to={service.inquiryPath}>Request setup <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <div className="lg:self-center">
          <h3 className="text-lg font-semibold">From connected tools to a working process</h3>
          <ul className="mt-5 space-y-4">{service.includes.map((item) => <li key={item} className="flex items-start gap-3 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{item}</span></li>)}</ul>
          <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">{service.scopeNote}</p>
        </div>
      </div>
    </section>
  );
}