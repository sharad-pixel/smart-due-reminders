import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Check, Mail, Zap, Heart, Building2, Users, Shield, ArrowRight, ScanSearch, FileSignature } from "lucide-react";
import MarketingLayout from "@/components/layout/MarketingLayout";
import SaaSBenefits from "@/components/SaaSBenefits";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { PersonaAvatar } from "@/components/ai/PersonaAvatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { personaConfig } from "@/lib/personaConfig";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PLAN_CONFIGS, SEAT_PRICING, ANNUAL_DISCOUNT_RATE, CREDIT_PRICING, LIVE_CONTRACTS_PRICING, INVOICE_PRICING, SMART_INGESTION_PRICING, CREDITS_PER_INVOICE, costPerCredit, savingsVsBase, formatPrice } from "@/lib/subscriptionConfig";
import { CostComparisonSection } from "@/components/marketing/CostComparisonSection";
import SEOHead from "@/components/seo/SEOHead";
import { PAGE_SEO, generateFAQSchema } from "@/lib/seoConfig";
import SmallBusinessSetup from "@/components/marketing/services/SmallBusinessSetup";
import { FREE_SIGNUP, SHOW_MONTHLY_PLANS } from "@/lib/freeSignup";

/**
 * Pricing page — Credit Economy v2
 * Platform Access Fee + Included Credits + Metered Add-Ons (Twilio-style)
 * 1 invoice processed/month = 2 credits. Overage: $0.80 pre-paid / $1.00 on-demand.
 * Live Contracts metered at $5/contract/mo (includes alerts + standard risk).
 * Annual billing = 20% discount.
 */

const planMeta = (key: 'launch' | 'starter' | 'growth' | 'professional') => {
  const c = PLAN_CONFIGS[key];
  return {
    name: c.displayName,
    monthlyPrice: c.monthlyPrice,
    annualPrice: c.annualPrice,
    equivalentMonthly: c.equivalentMonthly,
    period: "/month",
    invoiceLimit: `${c.creditAllotment.toLocaleString()} credits/month (about ${c.invoiceLimit.toLocaleString()} invoices)`,
    costPerCredit: costPerCredit(c),
    savingsPct: savingsVsBase(c),
    contractLimit: `Live Contracts: ${LIVE_CONTRACTS_PRICING.creditsPerContract} credits each per month`,
    seatLimit: `${c.includedSeats} team seat${c.includedSeats === 1 ? '' : 's'} included`,
    cta: "Choose Plan",
    planType: key,
  };
};

const plans = [
  { ...planMeta('launch'), description: "Low-floor entry for independents — keep your costs flexible.", popular: false },
  { ...planMeta('starter'), description: "Small AR teams with predictable contract monitoring.", popular: false },
  { ...planMeta('growth'), description: "Scaling SaaS / mid-market with risk-aware workflows.", popular: true },
  { ...planMeta('professional'), description: "High-volume operations with bundled contract intelligence.", popular: false },
  {
    name: "Enterprise / Custom",
    monthlyPrice: 0,
    annualPrice: 0,
    equivalentMonthly: 0,
    period: "",
    invoiceLimit: "Custom credit volume",
    costPerCredit: 0,
    savingsPct: 0,
    description: "Everything in Professional, plus: Custom integrations, CS case intelligence, cross-functional alignment with Finance, Sales & RevOps teams.",
    cta: "Contact Sales",
    planType: "enterprise",
    popular: false
  }
];

const platformFeatures = [
  "All 6 AI collection agents",
  "Stripe & QuickBooks integrations",
  "AI Smart Ingestion (Google Drive PDF extraction)",
  "Email campaigns",
  "Full automation suite",
  "Collection intelligence dashboard",
  "Team collaboration tools",
  "Advanced analytics & reporting",
  "Priority support"
];

const enterpriseFeatures = [
  "Custom Salesforce RCA & Revenue platform integrations",
  "Real-time CS Case feed (Salesforce, Zendesk, Intercom)",
  "Agents informed by invoice + case + relationship context",
  "Risk-aware tone shifting based on open cases & churn signals",
  "Dedicated integration workshop, API mapping & tuning"
];

const icpBenefits = [
  {
    title: "Launch",
    description: "Independent consultants and sole proprietors with lean operations needing full platform power",
    link: "/solutions/solo-pro"
  },
  {
    title: "Small Businesses",
    description: "Six AI-assisted agents guiding follow-ups, payment links in every message, risk-aware workflows",
    link: "/solutions/small-businesses"
  },
  {
    title: "Professional Services",
    description: "Replace uncomfortable reminders with context-aware outreach for agencies, consultants, and firms",
    link: "/solutions/professional-services"
  },
  {
    title: "SaaS Companies",
    description: "Reduce revenue leakage with proactive intelligence, Finance & RevOps-friendly workflows",
    link: "/solutions/saas"
  }
];

const Pricing = () => {
  const navigate = useNavigate();
  const [isAnnual, setIsAnnual] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);

  useEffect(() => {
    
    // Check if user has an active subscription
    checkSubscription();
  }, []);

  const checkSubscription = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_status, plan_type')
        .eq('id', session.user.id)
        .maybeSingle();
      
      if (profile?.subscription_status === 'active' || profile?.subscription_status === 'trialing') {
        setHasActiveSubscription(true);
        setCurrentPlan(profile?.plan_type);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  };

  const handlePlanClick = async (planType: string) => {
    if (planType === "enterprise") {
      navigate("/contact-us");
      return;
    }
    
    setLoading(planType);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate(`/signup?plan=${planType}&billing=${isAnnual ? 'annual' : 'monthly'}`);
        return;
      }

      // If user has an active subscription, redirect to customer portal to manage/change plan
      if (hasActiveSubscription) {
        const { data, error } = await supabase.functions.invoke('customer-portal');
        
        if (error) throw error;
        
        if (data?.url) {
          window.open(data.url, '_blank');
        }
        return;
      }

      // New subscription checkout
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { 
          planId: planType,
          billingInterval: isAnnual ? 'year' : 'month'
        }
      });

      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to start checkout');
    } finally {
      setLoading(null);
    }
  };

  // Calculate discount percentage for display
  const discountPercent = Math.round(ANNUAL_DISCOUNT_RATE * 100);

  // Pricing FAQs for structured data
  const pricingFaqs = [
    { question: 'Is signing up free?', answer: FREE_SIGNUP.line },
    { question: 'Why do AI features use credits?', answer: FREE_SIGNUP.creditsLine },
    { question: 'Do I need a monthly plan?', answer: 'No. You create a free account and pre-purchase credits only when you want to use AI features.' },
  ];

  return (
    <MarketingLayout>
      <SEOHead
        title={PAGE_SEO.pricing.title}
        description={PAGE_SEO.pricing.description}
        keywords={PAGE_SEO.pricing.keywords}
        canonical="https://recouply.ai/pricing"
        breadcrumbs={[{ name: 'Pricing', url: 'https://recouply.ai/pricing' }]}
        structuredData={generateFAQSchema(pricingFaqs)}
      />
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
            Free to sign up
          </div>
          <h1 className="text-5xl font-bold mb-6">
            Sign up free. <span className="text-primary">Pre-purchase credits</span> for the AI you use.
          </h1>
          <p className="text-xl text-muted-foreground mb-4">{FREE_SIGNUP.line}</p>
          <p className="text-lg text-primary font-medium mb-8">{FREE_SIGNUP.creditsLine}</p>
          <Button size="lg" onClick={() => navigate("/signup")}>{FREE_SIGNUP.cta}</Button>
        </div>
      </section>

      {/* Inclusive Mission Section */}
      <section className="py-16 px-4 border-y border-border/80 bg-card">
        <div className="container mx-auto max-w-4xl text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-primary mb-3">
            Built to Scale With Your Volume
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
            Revenue Intelligence for <span className="text-primary">Every</span> Stage
          </h2>
          <p className="text-base text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            We believe every business—small or large—deserves AR automation and collection intelligence 
            so you can get paid on time. Unlike competitors that only serve enterprise-scale operations, 
            Recouply.ai is built for businesses at every stage.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8 text-left">
            <div className="enterprise-card p-6">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="h-4.5 w-4.5 text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-1.5">Launch</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Sign up free with full platform access, and pre-purchase credits only for AI features
              </p>
            </div>
            <div className="enterprise-card p-6">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Building2 className="h-4.5 w-4.5 text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-1.5">Growing Teams</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Scale with volume-based pricing that grows with you
              </p>
            </div>
            <div className="enterprise-card p-6">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="h-4.5 w-4.5 text-primary" />
              </div>
              <h3 className="font-semibold text-base mb-1.5">Enterprise Ready</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Custom integrations for high-volume operations
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cost Comparison: Human Collectors vs AI Agents */}
      <CostComparisonSection onCTAClick={() => navigate("/signup")} />

      {/* Per-Invoice ROI & AI vs Human Comparison */}
      <section className="py-16 px-4 bg-background">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              <span className="text-primary">{formatPrice(INVOICE_PRICING.perInvoice, { showCents: true })}</span> to Protect a <span className="text-primary">$4,000</span> Invoice
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The average B2B invoice is $4,000. Recouply.ai puts 6 AI agents on it for {formatPrice(INVOICE_PRICING.perInvoice, { showCents: true })} — that's <span className="font-semibold text-foreground">0.05%</span> of the invoice value.
            </p>
          </div>

          {/* The Math */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="border border-primary/40 border-t-2 border-t-primary relative overflow-hidden shadow-sm">
              <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />
              <CardContent className="pt-8 text-center">
                <p className="text-sm font-semibold text-primary uppercase tracking-wide mb-3">Recouply.ai Cost</p>
                <div className="text-5xl font-bold font-mono tabular-nums text-primary mb-2">{formatPrice(INVOICE_PRICING.perInvoice, { showCents: true })}</div>
                <p className="text-muted-foreground text-sm mb-4">per invoice / month</p>
                <div className="bg-primary/5 rounded-lg p-3 text-sm">
                  <p className="font-medium text-foreground">6 AI agents, 24/7, zero oversight needed</p>
                  <p className="text-muted-foreground text-xs mt-1">Consistent follow-ups on every invoice, every time</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border shadow-sm">
              <CardContent className="pt-8 text-center">
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Avg. Invoice Value</p>
                <div className="text-5xl font-bold font-mono tabular-nums text-foreground mb-2">$4,000</div>
                <p className="text-muted-foreground text-sm mb-4">typical B2B invoice at risk</p>
                <div className="bg-muted/50 rounded-lg p-3 text-sm">
                  <p className="font-medium text-foreground">One missed invoice = real revenue loss</p>
                  <p className="text-muted-foreground text-xs mt-1">Manual teams let invoices age silently into write-offs</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-accent/50">
              <CardContent className="pt-8 text-center">
                <p className="text-sm font-semibold text-accent uppercase tracking-wide mb-3">ROI Per Invoice</p>
                <div className="text-6xl font-bold text-accent mb-2">2,000x</div>
                <p className="text-muted-foreground text-sm mb-4">value protected per dollar spent</p>
                <div className="bg-accent/5 rounded-lg p-3 text-sm">
                  <p className="font-medium text-foreground">Recovering 1 invoice pays for years of Recouply</p>
                  <p className="text-muted-foreground text-xs mt-1">$4,000 recovered ÷ $1.99 = 2,010x return</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Agents vs Human Collectors */}
          <div className="mb-10">
            <h3 className="text-2xl font-bold text-center mb-6">
              Why AI Agents Outperform Manual Collections
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              {/* AI Agents */}
              <Card className="border-2 border-primary/30">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <h4 className="text-lg font-bold">AI Agents — No Oversight Required</h4>
                  </div>
                  <ul className="space-y-3 text-sm">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span><strong>Consistent every time</strong> — same professional tone on invoice #1 and invoice #500</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span><strong>Zero follow-up gaps</strong> — never forgets a reminder, never takes PTO</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span><strong>Risk-aware escalation</strong> — automatically adjusts tone based on aging and payment behavior</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span><strong>Operates 24/7/365</strong> — catches issues before they escalate, weekends and holidays included</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span><strong>Full audit trail</strong> — every action logged, every communication tracked automatically</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Human Collectors */}
              <Card className="border-2 border-muted">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-xl">👤</span>
                    </div>
                    <h4 className="text-lg font-bold">Manual Teams — Requires Constant Oversight</h4>
                  </div>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-destructive mt-0.5 flex-shrink-0">✗</span>
                      <span><strong className="text-foreground">Inconsistent follow-ups</strong> — tone, timing, and quality vary by person and mood</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-destructive mt-0.5 flex-shrink-0">✗</span>
                      <span><strong className="text-foreground">Invoices fall through cracks</strong> — PTO, sick days, turnover creates coverage gaps</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-destructive mt-0.5 flex-shrink-0">✗</span>
                      <span><strong className="text-foreground">Reactive, not proactive</strong> — issues discovered after they've already escalated</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-destructive mt-0.5 flex-shrink-0">✗</span>
                      <span><strong className="text-foreground">Requires management overhead</strong> — training, QA reviews, performance tracking</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-destructive mt-0.5 flex-shrink-0">✗</span>
                      <span><strong className="text-foreground">Limited documentation</strong> — conversations go unrecorded, context gets lost between handoffs</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Bottom Callout */}
          <div className="text-center bg-card border rounded-xl p-6 max-w-3xl mx-auto">
            <p className="text-foreground font-medium mb-2">
              💡 At <span className="text-primary font-bold">{formatPrice(INVOICE_PRICING.perInvoice, { showCents: true })}/invoice</span>, you're not paying for software — you're paying for certainty that every dollar owed is being actively pursued.
            </p>
            <p className="text-sm text-muted-foreground">
              No manager required. No inconsistency. No invoices slipping through cracks. Just reliable, always-on collection intelligence protecting your cash flow.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Cards Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-5xl px-4 mb-12" data-testid="free-signup-pricing">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Free account, pre-purchased AI credits</h2>
            <p className="text-lg text-muted-foreground">No monthly plan to choose. Add credits when you want AI to do the work.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card rounded-xl border p-6 flex flex-col">
              <h3 className="text-2xl font-bold mb-2">Free account</h3>
              <div className="mb-2"><span className="text-4xl font-bold">$0</span><span className="text-muted-foreground"> to sign up</span></div>
              <p className="text-sm text-muted-foreground mb-4">{FREE_SIGNUP.line}</p>
              <ul className="space-y-2 text-sm mb-6 flex-1">
                {["Your workspace, accounts and invoices", "Stripe and QuickBooks connections", "Dashboards and payment tracking", "No card needed to sign up"].map((item) => (
                  <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />{item}</li>
                ))}
              </ul>
              <Button onClick={() => navigate("/signup")}>{FREE_SIGNUP.cta}</Button>
            </div>
            <div className="bg-card rounded-xl border p-6 flex flex-col ring-2 ring-primary">
              <h3 className="text-2xl font-bold mb-2">AI credits</h3>
              <div className="mb-2"><span className="text-4xl font-bold">{FREE_SIGNUP.prepaidPerCredit}</span><span className="text-muted-foreground"> per pre-purchased credit</span></div>
              <p className="text-sm text-muted-foreground mb-4">{FREE_SIGNUP.creditsLine}</p>
              <ul className="space-y-2 text-sm mb-6 flex-1">
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />AI report refresh: 1 credit each</li>
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />AI document scanning: {SMART_INGESTION_PRICING.creditsPerPage} credit per page</li>
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />AI customer profile and credit assessment: 1 credit</li>
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />Buy any amount from 10 credits, in your Billing page</li>
              </ul>
              <Button variant="outline" onClick={() => navigate("/signup")}>Sign up, then add credits</Button>
            </div>
          </div>
        </div>
        {SHOW_MONTHLY_PLANS && (
        <div className="container mx-auto text-center max-w-4xl mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Choose Your Plan
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Select the plan that matches your monthly credit needs. Larger plans cost less per credit.
          </p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4">
            <Label htmlFor="billing-toggle" className={!isAnnual ? "font-semibold" : "text-muted-foreground"}>
              Monthly
            </Label>
            <Switch
              id="billing-toggle"
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
            />
            <Label htmlFor="billing-toggle" className={isAnnual ? "font-semibold" : "text-muted-foreground"}>
              Annual
            </Label>
            {isAnnual && (
              <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                Save {discountPercent}%
              </Badge>
            )}
          </div>
        </div>

        )}
        <div className="container mx-auto max-w-7xl px-4">
          {SHOW_MONTHLY_PLANS && (<>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`bg-card rounded-xl border p-6 flex flex-col relative ${
                  plan.popular ? "ring-2 ring-primary shadow-xl scale-[1.02]" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-sm font-medium px-4 py-1 rounded-full flex items-center gap-1">
                    <Zap className="h-3 w-3" /> Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-2 mt-2">{plan.name}</h3>
                <div className="mb-2">
                  {plan.planType === "enterprise" ? (
                    <span className="text-4xl font-bold">Custom</span>
                  ) : isAnnual ? (
                    <>
                      <span className="text-4xl font-bold">{formatPrice(plan.annualPrice)}</span>
                      <span className="text-muted-foreground">/year</span>
                    </>
                  ) : (
                    <>
                      <span className="text-4xl font-bold">{formatPrice(plan.monthlyPrice)}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </>
                  )}
                </div>
                {isAnnual && plan.planType !== "enterprise" && (
                  <div className="mb-2">
                    <p className="text-xs text-green-600 font-medium">
                      Billed annually ({discountPercent}% off)
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Equivalent to {formatPrice(plan.equivalentMonthly)}/month
                    </p>
                  </div>
                )}
                {!isAnnual && plan.planType !== "enterprise" && (
                  <p className="text-xs text-muted-foreground mb-2">Billed monthly</p>
                )}
                <p className="text-sm font-medium text-primary mb-1">{plan.invoiceLimit}</p>
                {plan.planType !== "enterprise" && (
                  <p className="text-xs text-muted-foreground mb-2">
                    {formatPrice(plan.costPerCredit, { showCents: true })} per credit
                    {plan.savingsPct > 0 && (
                      <span className="ml-1 font-medium text-green-600">· Save {plan.savingsPct}% per credit vs Launch</span>
                    )}
                  </p>
                )}
                <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>
                
                <div className="border-t pt-4 mb-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">
                    {plan.planType === "enterprise" ? "Case Intelligence & Custom Integrations" : "Full Platform Access"}
                  </p>
                  <ul className="space-y-2 mb-4 flex-1">
                    {(plan.planType === "enterprise" ? enterpriseFeatures : platformFeatures.slice(0, 4)).map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-xs">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.planType !== "enterprise" && (
                  <div className="text-xs text-muted-foreground mb-4 bg-muted/50 p-2 rounded space-y-1">
                    <p>Extra invoices: {CREDITS_PER_INVOICE} credits each · {formatPrice(CREDIT_PRICING.prepaidPerCredit, { showCents: true })}/credit prepaid or {formatPrice(CREDIT_PRICING.overagePerCredit, { showCents: true })}/credit on demand</p>
                    <p>
                      +{formatPrice(isAnnual ? SEAT_PRICING.annualPrice : SEAT_PRICING.monthlyPrice)} per additional user/{isAnnual ? 'year' : 'month'}
                      {isAnnual && <span className="text-green-600 ml-1">({discountPercent}% off)</span>}
                    </p>
                  </div>
                )}

                <Button
                  size="lg"
                  className="w-full mt-auto"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={() => handlePlanClick(plan.planType)}
                  disabled={loading === plan.planType}
                >
                  {loading === plan.planType ? 'Processing...' : plan.planType === "enterprise" ? (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      {plan.cta}
                    </>
                  ) : hasActiveSubscription ? (
                    currentPlan === plan.planType ? 'Current Plan' : 'Change Plan'
                  ) : (
                    plan.cta
                  )}
                </Button>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center space-y-2">
            <p className="text-sm text-muted-foreground bg-background/50 inline-block px-6 py-3 rounded-lg">
              Each invoice uses 2 credits per monthly term: invoices open at the start of the term are charged then, and new invoices when they arrive. Extra invoices also use 2 credits each, from prepaid credits first.
            </p>
            <div className="mx-auto mt-4 max-w-2xl overflow-x-auto rounded-lg border bg-background/70 text-left">
              <table className="w-full text-sm">
                <caption className="px-4 pt-3 text-left font-semibold">Cost per credit by plan</caption>
                <thead>
                  <tr className="text-xs text-muted-foreground">
                    <th className="px-4 py-2 font-medium">Plan</th>
                    <th className="px-4 py-2 font-medium">Credits / month</th>
                    <th className="px-4 py-2 font-medium">Cost per credit</th>
                    <th className="px-4 py-2 font-medium">Saving vs Launch</th>
                  </tr>
                </thead>
                <tbody>
                  {(['launch', 'starter', 'growth', 'professional'] as const).map((key) => {
                    const c = PLAN_CONFIGS[key];
                    const pct = savingsVsBase(c);
                    return (
                      <tr key={key} className="border-t">
                        <td className="px-4 py-2 font-medium">{c.displayName}</td>
                        <td className="px-4 py-2">{c.creditAllotment.toLocaleString()}</td>
                        <td className="px-4 py-2">{formatPrice(costPerCredit(c), { showCents: true })}</td>
                        <td className="px-4 py-2 text-green-600">{pct > 0 ? `${pct}%` : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          </>)}

          {/* Add-ons: Smart Ingestion + Live Contracts */}
          <div className="mt-10 grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-xl bg-primary/10">
                    <ScanSearch className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">AI Smart Ingestion</h3>
                    <p className="text-sm text-muted-foreground">AI Smart Ingestion — Google Drive PDF extraction on every account</p>
                  </div>
                  <Badge className="ml-auto bg-primary/10 text-primary border-primary/20 hover:bg-primary/15">Add-on</Badge>
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-4xl font-bold text-primary">1 credit</span>
                  <span className="text-muted-foreground">per page</span>
                </div>
                <div className="text-sm text-muted-foreground mb-3">
                  Uses your pre-purchased credits at <strong className="text-foreground">$0.80/credit</strong> prepaid or $1.00/credit on demand
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    AI Smart Ingestion reads any PDF — digital, scanned paper invoices, or photos
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    Charged per page on approval (e.g. a 3-page invoice = 3 credits)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    Rejected & duplicate files are free • aggregated monthly on your billing cycle
                  </li>
                </ul>
                <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/signup")}>
                  Get Started <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>

            {/* Live Contracts Add-on */}
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-xl bg-primary/10">
                    <FileSignature className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Live Contracts</h3>
                    <p className="text-sm text-muted-foreground">Automation & AI risk assessments for every active contract</p>
                  </div>
                  <Badge className="ml-auto bg-primary/10 text-primary border-primary/20 hover:bg-primary/15">Add-on</Badge>
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-4xl font-bold text-primary">{LIVE_CONTRACTS_PRICING.creditsPerContract} credits</span>
                  <span className="text-muted-foreground">per contract · per monthly term</span>
                </div>
                <div className="text-sm text-muted-foreground mb-3">
                  Each active contract in the month uses 5 credits: prepaid credits ($0.80) first, then on-demand ($1.00)
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground mb-4">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    Contract Intelligence extraction, Draft/Posted invoice lifecycle & Stripe sync
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    ASC 606 revenue recognition, ECL / collectability scoring & risk flags
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    Renewal, expiration & critical-date alerts tracked per account
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    Billed only on active contracts — usage recorded monthly on every account
                  </li>
                </ul>
                <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/signup")}>
                  Get Started <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ICP-Relevant Benefits */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-4">
            Built for Your Industry
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Recouply.ai's six agents are optimized for businesses seeking proactive intelligence across verticals
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            {icpBenefits.map((benefit, idx) => (
              <Card 
                key={idx} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(benefit.link)}
              >
                <CardContent className="pt-6">
                  <h3 className="text-xl font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SaaS Benefits */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-4">
            Designed for SaaS Companies
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Every account includes SaaS-optimized features to reduce revenue leakage with intelligence that compounds
          </p>
          <SaaSBenefits />
        </div>
      </section>

      {/* AI Personas Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-muted/10 to-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-4">
            <div className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
              Accounts Receivable Intelligence Platform
            </div>
          </div>
          <h2 className="text-3xl font-bold text-center mb-4">
            Meet Your Six AI-Assisted Agents
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Every account includes access to six specialized agents—learning from every interaction, reviewed before action
          </p>
          <TooltipProvider delayDuration={100}>
            <div className="flex justify-center items-center gap-8 flex-wrap mb-8">
              {Object.values(personaConfig).filter((persona) => persona.name !== "Nicolas").map((persona, index) => (
                <Tooltip key={persona.name}>
                  <TooltipTrigger asChild>
                    <div 
                      className="hover-scale cursor-pointer animate-fade-in transition-all duration-300"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="p-4 rounded-2xl bg-card border-2 border-transparent hover:border-primary/20 hover:shadow-xl transition-all duration-300">
                        <PersonaAvatar persona={persona} size="xl" />
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent 
                    side="bottom" 
                    className="max-w-xs p-4 animate-scale-in bg-card border-2"
                    sideOffset={10}
                  >
                    <div className="space-y-2">
                      <h4 className="font-bold text-lg">{persona.name}</h4>
                      <p className="text-sm font-medium" style={{ color: persona.color }}>
                        {persona.description}
                      </p>
                      <p className="text-xs text-muted-foreground italic">
                        "{persona.tone}"
                      </p>
                      <div className="pt-2 border-t mt-2">
                        <p className="text-xs font-semibold mb-1">Coverage:</p>
                        <p className="text-xs text-muted-foreground">
                          {persona.name === "Nicolas" ? "Account-Level Support" : `${persona.bucketMin}-${persona.bucketMax || "+"} Days Past Due`}
                        </p>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                <span className="inline-block w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                Hover over each agent to learn their specialty
              </p>
            </div>
          </TooltipProvider>
        </div>
      </section>

      {/* Pricing Philosophy & Credibility Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Why We Price This Way</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Recouply.ai follows proven SaaS pricing models used by leading software platforms.
              We combine free accounts with seat-based and usage-based pricing so customers 
              only pay for what they use — and can scale without surprises.
            </p>
          </div>
          
          <div className="bg-card border rounded-xl p-6 md:p-8">
            <h3 className="text-lg font-semibold mb-4 text-center">Industry Research & Best Practices</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <a 
                href="https://www.togai.com/blog/price-transparency-customer-loyalty/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
              >
                <div className="w-2 h-2 mt-2 bg-primary rounded-full flex-shrink-0"></div>
                <div>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    Transparent SaaS pricing builds trust and loyalty
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">togai.com</p>
                </div>
              </a>
              
              <a 
                href="https://stripe.com/resources/more/usage-based-pricing-for-saas-how-to-make-the-most-of-this-pricing-model" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
              >
                <div className="w-2 h-2 mt-2 bg-primary rounded-full flex-shrink-0"></div>
                <div>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    Why usage-based pricing works for SaaS businesses
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">stripe.com</p>
                </div>
              </a>
              
              <a 
                href="https://tomtunguz.com/seat-vs-usage-based-pricing/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
              >
                <div className="w-2 h-2 mt-2 bg-primary rounded-full flex-shrink-0"></div>
                <div>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    Per-seat vs. usage-based pricing frameworks for SaaS
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">tomtunguz.com</p>
                </div>
              </a>
              
              <a 
                href="https://userpilot.com/blog/pricing-page-best-practices/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
              >
                <div className="w-2 h-2 mt-2 bg-primary rounded-full flex-shrink-0"></div>
                <div>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    SaaS pricing page best practices that improve conversion
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">userpilot.com</p>
                </div>
              </a>
              
              <a 
                href="https://www.vendr.com/blog/usage-based-pricing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors group md:col-span-2 md:max-w-md md:mx-auto"
              >
                <div className="w-2 h-2 mt-2 bg-primary rounded-full flex-shrink-0"></div>
                <div>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    Why SaaS companies adopt hybrid pricing models
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">vendr.com</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Professional Services Callout */}
      <SmallBusinessSetup />
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-3xl">
          <div
            className="rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 to-background p-6 flex flex-col sm:flex-row items-center gap-4 cursor-pointer hover:border-primary/40 transition-colors"
            onClick={() => navigate("/professional-services")}
          >
            <div className="p-3 rounded-xl bg-primary/10 flex-shrink-0">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="font-semibold text-sm">Need Help Vetting Your Data First?</p>
              <p className="text-xs text-muted-foreground">Structured onboarding, founder-led data validation, and governance-first imports — starting at $2,500.</p>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5 flex-shrink-0" onClick={(e) => { e.stopPropagation(); navigate("/professional-services"); }}>
              Learn More <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Is signing up free?</h3>
              <p className="text-muted-foreground">
                {FREE_SIGNUP.line}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Why do AI features use credits?</h3>
              <p className="text-muted-foreground">
                {FREE_SIGNUP.creditsLine} You only pay for the AI work you actually run.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">How do I pre-purchase credits?</h3>
              <p className="text-muted-foreground">
                Open Billing in your account and choose how many credits to add. Pre-purchased credits cost {FREE_SIGNUP.prepaidPerCredit} each and are used before any on-demand usage at {formatPrice(CREDIT_PRICING.overagePerCredit, { showCents: true })} per credit.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Do I need a monthly plan?</h3>
              <p className="text-muted-foreground">
                No. There is no monthly plan to choose and no trial that runs out.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">How much do additional team members cost?</h3>
              <p className="text-muted-foreground">
                Each additional active user is billed at <strong>${SEAT_PRICING.monthlyPrice} per month</strong>. The account owner is always included free.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
              <p className="text-muted-foreground">
                We accept all major credit cards through Stripe. Enterprise customers can request invoicing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Revenue?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Sign up free and let our AI-native Revenue Intelligence platform review every contract for completeness and surface risk before it costs you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => navigate("/signup")}>
              {FREE_SIGNUP.cta}
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/contact-us")}>
              Book a Demo
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};

export default Pricing;
