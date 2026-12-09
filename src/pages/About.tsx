import { useNavigate } from "react-router-dom";
import MarketingLayout from "@/components/layout/MarketingLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Brain,
  Target,
  Zap,
  Shield,
  CheckCircle,
  ArrowRight,
  Briefcase,
  Award,
  Users,
  TrendingUp,
  Bot,
} from "lucide-react";
import founderPhoto from "@/assets/founder-sharad-anime.png";
import founderCarPhoto from "@/assets/founder-car-anime.png";
import adobeLogo from "@/assets/adobe-logo.svg.asset.json";
import {
  founderConfig,
  founderAdobeRole,
  companyTimeline,
  notableCompanies,
} from "@/lib/founderConfig";
import SEO from "@/components/seo/SEO";
import { PersonaAvatar } from "@/components/ai/PersonaAvatar";

const operatingDimensions = [
  {
    number: "01",
    title: "Collections Intelligence",
    subtitle: "Turn reactive collections into proactive cash management.",
    description: "Our AI-powered collections capabilities help finance teams prioritize outstanding receivables, understand customer payment behavior, automate follow-up workflows, and manage exceptions with appropriate human oversight. The objective isn't simply to send more reminders. It's to make every collections action more informed, timely, and effective.",
    icon: Brain,
  },
  {
    number: "02",
    title: "Contract Intelligence",
    subtitle: "Keep commercial commitments visible after signature.",
    description: "Recouply.ai helps organizations extract, organize, and monitor critical commercial information, including payment terms, renewal dates, contractual obligations, and revenue-related milestones. By connecting contract information with downstream financial workflows, businesses gain better visibility into the commitments that influence revenue and cash flow.",
    icon: Building2,
  },
  {
    number: "03",
    title: "Revenue Intelligence",
    subtitle: "Reliable decisions begin with reliable data.",
    description: "Our revenue intelligence capabilities help finance teams analyze recurring revenue, invoice activity, customer payment trends, aging receivables, and emerging financial risks. We bring greater visibility to ARR, MRR, ACV, and TCV while helping teams identify inconsistencies, potential revenue leakage, and opportunities for operational improvement.",
    icon: TrendingUp,
  },
];

const philosophy = [
  {
    title: "Data Quality Is Not Optional",
    description: "AI is only as useful as the information behind it. Inaccurate customer records, inconsistent contract terms, and disconnected billing information undermine even the most sophisticated technology. Data integrity and financial visibility are central to our approach.",
    icon: Shield,
  },
  {
    title: "Intelligence Must Lead to Action",
    description: "Finance teams need systems that identify issues, recommend next steps, coordinate workflows, and help move work forward. AI should do more than generate insights; it should help turn those insights into meaningful operational outcomes.",
    icon: Zap,
  },
  {
    title: "Automation Should Strengthen Human Judgment",
    description: "Financial decisions require accountability, context, and trust. Our approach combines intelligent automation with human-in-the-loop controls, approval workflows, and transparent processes so finance professionals retain appropriate oversight.",
    icon: Users,
  },
];

const differences = [
  ["Deep financial operations expertise", "Grounded in real-world enterprise Quote-to-Cash challenges."],
  ["AI-powered workflows", "Designed around practical business processes and measurable outcomes."],
  ["Connected financial intelligence", "Contracts, receivables, customer information, and revenue metrics in clearer focus."],
  ["Human-centered automation", "Operational efficiency balanced with appropriate financial controls."],
  ["An evolving platform", "Built to support the changing needs of modern finance organizations."],
];

const About = () => {
  const navigate = useNavigate();

  return (
    <MarketingLayout>
      <SEO
        title="About Our Founder & Company | Recouply.ai"
        description="Meet founder Sharad Chanana and learn how deal operations, pricing, and quote-to-cash experience shapes Recouply.ai's product and services."
        canonical="https://recouply.ai/about"
        keywords="Recouply builder, deal desk, deal strategy, revenue intelligence, contract intelligence, collections intelligence, quote to cash, Sharad Chanana"
      />

      <section className="relative overflow-hidden border-b border-border/80 bg-card py-20 lg:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-[0.28] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary mb-5">
              <Briefcase className="w-3.5 h-3.5" />
              About Recouply.ai
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-[1.08] tracking-tight">
              Cash is King. Data is Power.{ " " }
              <span className="text-primary">Intelligence Changes Everything.</span>
            </h1>
            <p className="text-xl md:text-2xl text-foreground font-medium mb-5">
              Revenue tells you what you've earned. Cash determines what you can do next.
            </p>
            <p className="text-lg md:text-xl text-muted-foreground mb-5 max-w-3xl mx-auto leading-relaxed">
              Every business depends on cash flow. Yet behind even the most successful companies, critical financial information is often scattered across contracts, CRM platforms, billing systems, spreadsheets, and disconnected workflows.
            </p>
            <p className="text-base md:text-lg text-muted-foreground mb-9 max-w-3xl mx-auto leading-relaxed">
              The result is revenue leakage, delayed collections, unreliable forecasts, missed contractual obligations, and finance teams spending more time reconciling information than acting on it.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <div className="flex items-center gap-3.5 bg-background border border-border rounded-full px-5 py-2.5 shadow-sm">
                <img
                  src={founderPhoto}
                  alt={founderConfig.name}
                  className="w-11 h-11 rounded-full object-cover object-[center_15%] border border-border"
                />
                <div className="text-left">
                  <p className="font-semibold text-sm text-foreground">{founderConfig.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {founderConfig.yearsExperience} years across Deal Ops, Strategy, Q2C & C2C
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {notableCompanies.slice(0, 5).map((company) => (
                <Badge key={company} variant="outline" className="px-3 py-1">{company}</Badge>
              ))}
              <Badge variant="outline" className="px-3 py-1">+{notableCompanies.length - 5} more</Badge>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10 dark:opacity-[0.07]"
          style={{ backgroundImage: `url(${founderCarPhoto})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-card/80 via-card/60 to-card/80" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-5 gap-12 items-start">
              <div className="lg:col-span-2">
                <div className="lg:sticky lg:top-24">
                  <div className="relative w-full aspect-square max-w-sm mx-auto rounded-2xl bg-muted overflow-hidden border border-border shadow-md group">
                    <img
                      src={founderPhoto}
                      alt={founderConfig.name}
                      className="w-full h-full object-cover object-[center_15%] transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 via-background/70 to-transparent p-6">
                      <h2 className="text-2xl font-bold mb-1">{founderConfig.name}</h2>
                      <p className="text-muted-foreground">Founder, {founderConfig.company}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3 space-y-6">
                <Badge variant="secondary" className="mb-2">
                  <Award className="w-4 h-4 mr-2" />
                  Built From Experience. Driven by Purpose.
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                  Revenue operations experience behind a practical finance platform
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Recouply.ai wasn't born from a theoretical problem or the latest AI trend. It was born from decades of firsthand experience navigating the complexities of enterprise revenue operations.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Our founder, <strong className="text-foreground">Sharad Chanana</strong>, brings {founderConfig.yearsExperience} years of experience across Quote-to-Cash, Revenue Operations, Deal Desk, subscription and consumption-based monetization, billing transformation, and enterprise financial systems.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Through work with organizations including Workday, Adobe, ServiceTitan, Contentful, and other high-growth technology companies, he witnessed a recurring challenge: businesses invest heavily in generating revenue, but the systems responsible for converting that revenue into cash are often fragmented, manual, and unnecessarily complex.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Contracts contain financial obligations that don't always translate cleanly into billing. Customer data becomes inconsistent across platforms. Invoices age without timely intervention. Revenue teams operate in silos. These aren't isolated process problems; they're symptoms of disconnected revenue operations.
                </p>
                <p className="text-lg text-foreground font-medium leading-relaxed border-l-2 border-primary pl-5">
                  Recouply.ai was founded on a simple belief: finance teams deserve technology that connects the dots, understands the data, and helps them take action before small problems become expensive ones.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 border-y bg-muted/30" aria-labelledby="adobe-role-title">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-8">
              <img src={adobeLogo.url} alt="Adobe Inc. logo" className="w-16 h-16 shrink-0 object-contain" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-primary mb-2">{founderAdobeRole.company} · {founderAdobeRole.project}</p>
                <h2 id="adobe-role-title" className="text-2xl md:text-3xl font-bold leading-tight break-words">{founderAdobeRole.title}</h2>
                <p className="text-sm text-muted-foreground mt-3">{founderAdobeRole.period}</p>
              </div>
            </div>
            <div className="space-y-5 text-lg text-muted-foreground leading-relaxed">
              <p>{founderAdobeRole.introduction}</p>
              <p>{founderAdobeRole.collaboration}</p>
            </div>
            <h3 className="text-lg font-semibold mt-10 mb-6">Key areas of focus</h3>
            <ul className="grid md:grid-cols-2 gap-x-10 gap-y-6">
              {founderAdobeRole.focusAreas.map((area) => (
                <li key={area.title} className="border-l-2 border-primary/30 pl-5">
                  <h4 className="font-semibold mb-2">{area.title}</h4>
                  <p className="text-muted-foreground leading-relaxed">{area.description}</p>
                </li>
              ))}
            </ul>
            <p className="text-lg text-muted-foreground leading-relaxed mt-10 pt-8 border-t">{founderAdobeRole.conclusion}</p>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-14">
            <Badge variant="secondary" className="mb-4">
              <Target className="w-4 h-4 mr-2" />
              Our Mission
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Transform financial complexity into clarity, intelligence, and cash flow.
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-4">
              Our mission is to empower finance teams with intelligent tools that improve financial data quality, reduce operational friction, identify revenue risk, and accelerate the path from invoices to cash.
            </p>
            <p className="text-lg text-foreground font-medium">
              Finance professionals should spend less time chasing information and more time making decisions that strengthen their businesses.
            </p>
          </div>

          <div className="max-w-4xl mx-auto text-center mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary mb-3">What We Do</p>
            <h3 className="text-2xl md:text-3xl font-bold">One Connected View. From Contracts to Cash.</h3>
          </div>
          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {operatingDimensions.map((item) => (
              <Card key={item.number} className="border-primary/20 hover:shadow-lg transition-shadow">
                <CardContent className="pt-8 pb-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <span className="font-mono text-sm text-muted-foreground">{item.number}</span>
                  </div>
                  <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                  <p className="font-medium text-foreground mb-4">{item.subtitle}</p>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary mb-3">Our Philosophy</p>
            <h2 className="text-3xl md:text-4xl font-bold">Better Data. Smarter Actions. Stronger Cash Flow.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {philosophy.map((item) => (
              <Card key={item.title} className="bg-card/80 backdrop-blur-sm">
                <CardContent className="pt-8">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <Badge variant="secondary" className="mb-4">
              <TrendingUp className="w-4 h-4 mr-2" />
              Journey
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">The Founder's Career Timeline</h2>
            <p className="text-lg text-muted-foreground">From enterprise revenue operations to building the future of Revenue Intelligence</p>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <div className="absolute left-4 md:left-1/2 transform md:-translate-x-px top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-accent" />
              {companyTimeline.map((item) => (
                <div
                  key={`${item.year}-${item.company}`}
                  className={`relative flex items-start gap-8 mb-8 ${companyTimeline.indexOf(item) % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                >
                  <div className="absolute left-4 md:left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background z-10" />
                  <div className={`flex-1 ml-12 md:ml-0 ${companyTimeline.indexOf(item) % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12"}`}>
                    <Card className="inline-block text-left">
                      <CardContent className="p-6">
                        <Badge variant="outline" className="mb-2">{item.year}</Badge>
                        {item.company === founderAdobeRole.company && (
                          <img src={adobeLogo.url} alt="Adobe Inc. logo" className="w-10 h-10 object-contain my-3" />
                        )}
                        <h3 className="font-bold text-lg mb-2">{item.company}</h3>
                        <p className="text-muted-foreground text-sm">{item.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="hidden md:block flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary mb-3">Why Recouply.ai Is Different</p>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Built for the Realities of Finance. Not Just the Promise of AI.</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                Many technology solutions address individual pieces of the revenue lifecycle. One system manages contracts. Another handles billing. A third tracks receivables. Spreadsheets fill the gaps.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Recouply.ai takes a broader view: revenue performance depends on the quality of the entire commercial-to-financial process, not just the efficiency of one isolated function.
              </p>
            </div>
            <ul className="space-y-4">
              {differences.map(([title, description]) => (
                <li key={title} className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
                  <CheckCircle className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-1">{title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20 border-y bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary mb-3">Our Vision</p>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">A Future Where Finance Operates With Intelligence, Not Friction.</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              We envision a world where financial information moves seamlessly across the revenue lifecycle, where contractual commitments are visible before they become billing problems, and where overdue receivables are prioritized before they become significant cash-flow risks.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Finance leaders should be able to trust their data, understand their exposure, and make decisions with confidence. AI can handle repetitive operational work so people can focus on strategy, relationships, and growth.
            </p>
            <p className="text-xl text-foreground font-medium">A more connected, predictable, and intelligent journey from contract to cash.</p>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <img src={founderPhoto} alt={founderConfig.name} className="w-20 h-20 rounded-full object-cover object-[center_15%] border border-border mx-auto mb-5" />
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary mb-3">A Note From Our Founder</p>
              <h2 className="text-3xl md:text-4xl font-bold">Better visibility. Better data. Better control over cash flow.</h2>
            </div>
            <blockquote className="border-l-2 border-primary pl-6 md:pl-8 space-y-5">
              {founderConfig.founderNote.map((paragraph) => (
                <p key={paragraph} className="text-lg md:text-xl text-muted-foreground italic leading-relaxed">{paragraph}</p>
              ))}
            </blockquote>
            <div className="mt-8 pl-6 md:pl-8">
              <p className="font-semibold text-foreground">{founderConfig.name}</p>
              <p className="text-sm text-muted-foreground">Founder, Recouply.ai</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <Card className="relative overflow-hidden border-primary/20 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
              <CardContent className="relative p-8 md:p-12">
                <div className="grid md:grid-cols-3 gap-8 items-center">
                  <div className="flex justify-center">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl scale-110" />
                      <PersonaAvatar persona="nicolas" size="2xl" />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-4">
                    <Badge variant="secondary" className="mb-2">
                      <Bot className="w-4 h-4 mr-2" />
                      AI Support Agent
                    </Badge>
                    <h2 className="text-3xl md:text-4xl font-bold">Meet Nicolas</h2>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      Nicolas is Recouply's AI support agent and your guide across the platform. Nicolas provides step-by-step guidance, answers product and billing questions using our built-in Knowledge Base, and helps you navigate features with confidence.
                    </p>
                    <ul className="space-y-2 pt-2">
                      {[
                        "Contextual product guidance through the chat icon",
                        "Step-by-step onboarding and account-navigation help",
                        "Answers to product, billing, and feature questions",
                        "Knowledge Base guidance without collections routing",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Let's Build a More Intelligent Financial Future.</h2>
            <p className="text-xl text-muted-foreground mb-4 leading-relaxed">
              Your finance team deserves more than disconnected systems, manual follow-ups, and incomplete information.
            </p>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Discover how Recouply.ai brings collections, contract intelligence, and revenue visibility together to help businesses move from financial uncertainty to intelligent action.
            </p>
            <p className="font-semibold text-foreground mb-2">Cash is King. Data is Power.</p>
            <p className="text-primary font-semibold mb-8">Recouply.ai — Intelligence That Moves Revenue Forward.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="min-w-[220px]" onClick={() => navigate("/features")}>
                Explore the Platform
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="min-w-[220px]" onClick={() => navigate("/contact?intent=demo")}>
                Request a Demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default About;
