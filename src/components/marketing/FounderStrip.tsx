import { Link } from "react-router-dom";
import { Linkedin } from "lucide-react";
import founderPhoto from "@/assets/founder-sharad-anime.png";
import { founderConfig } from "@/lib/founderConfig";

const FounderStrip = () => (
  <section className="px-4 py-12">
    <div className="container mx-auto max-w-4xl rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
      <img src={founderPhoto} alt={`${founderConfig.name}, founder of Recouply.ai`} width={96} height={96} loading="lazy" className="h-24 w-24 rounded-full object-cover border border-border shrink-0" />
      <div className="flex-1 text-center sm:text-left">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">Built by an operator</p>
        <h2 className="text-xl font-semibold text-foreground">{founderConfig.name}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {founderConfig.yearsExperience} years running Deal Desk, pricing, and Quote-to-Cash at companies including Workday, ServiceTitan, and Contentful.
        </p>
        <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-4 text-sm font-medium">
          <Link to="/about" className="text-primary hover:underline">Read the founder story</Link>
          <a href={founderConfig.linkedIn} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-foreground/80 hover:text-foreground">
            <Linkedin className="h-4 w-4" aria-hidden="true" /> Sharad on LinkedIn
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default FounderStrip;
