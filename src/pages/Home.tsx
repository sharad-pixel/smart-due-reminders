import { lazy, Suspense } from "react";
import MarketingLayout from "@/components/layout/MarketingLayout";
import { O2CHomeHero, PlatformReminder, O2CFinalCTA } from "@/components/marketing/o2c/O2CLandingSections";
import { SmallBusinessPlatformSection } from "@/components/marketing/o2c/SmallBusinessPlatformSection";
import { ThreeWaysSection, CustomAppsIntroSection, AppExamplesSection, BuildVsBuySection, TechAndSecuritySection, UseCaseCTA } from "@/components/marketing/o2c/CustomAppSections";
import SEOHead from "@/components/seo/SEOHead";
import { generateFAQSchema } from "@/lib/seoConfig";

const RevenueJourney = lazy(() => import("@/components/marketing/enterprise/RevenueJourney"));
const ContractIntelligenceSection = lazy(() => import("@/components/marketing/enterprise/ContractIntelligenceSection"));
const CollectionIntelligenceSection = lazy(() => import("@/components/marketing/enterprise/CollectionIntelligenceSection"));
const CollectabilityAssuranceSection = lazy(() => import("@/components/marketing/enterprise/CollectabilityAssuranceSection"));
const ExecutiveDashboardSection = lazy(() => import("@/components/marketing/enterprise/ExecutiveDashboardSection"));
const AIRecommendationsSection = lazy(() => import("@/components/marketing/enterprise/AIRecommendationsSection"));
const EnterpriseFeaturesSection = lazy(() => import("@/components/marketing/enterprise/EnterpriseFeaturesSection"));
const IntegrationsShowcase = lazy(() => import("@/components/marketing/enterprise/IntegrationsShowcase"));
const CustomerResultsMetrics = lazy(() => import("@/components/marketing/enterprise/CustomerResultsMetrics"));
const FAQAccordion = lazy(() => import("@/components/marketing/FAQAccordion"));

const Home = () => {
  const homeFaqs = [
    { question: "How does Recouply.ai help small businesses grow revenue with credit terms?", answer: "Offering Net 15, Net 30, or Net 60 credit terms helps small businesses win larger B2B customers who cannot pay upfront by card. Recouply.ai connects directly to Stripe and QuickBooks to manage your entire collections workflow, monitor customer credit risk, and reconcile payments automatically so you stay in control of your receivables." },
    { question: "What is Recouply's Revenue Intelligence Platform?", answer: "Recouply is an AI-powered Revenue Intelligence Platform that unifies Contract Intelligence and Collection Intelligence — transforming every commercial agreement into structured revenue data and every customer interaction into predictable cash flow." },
    { question: "How is Recouply different from a CLM or an AR automation tool?", answer: "CLMs stop at signature. AR tools start at the invoice. Recouply connects the entire revenue lifecycle — from contract terms and renewal triggers to invoicing, collections, and executive cash forecasting." },
    { question: "What does Contract Intelligence do?", answer: "Contract Intelligence extracts commercial terms (ARR, MRR, ACV, TCV, professional services, renewals, notice periods, billing schedules), scores revenue exposure, and generates workflow tasks — all with confidence scoring and editable AI results." },
    { question: "What does Collection Intelligence do?", answer: "Collection Intelligence unifies contracts, invoices, payment history, promises to pay, risk scoring, communication timelines, and AI recommendations into a single customer profile — then executes prioritized, on-brand outreach with human approval." },
    { question: "What is Collectability Assurance?", answer: "Every contract ingested by Recouply is scored for collectability using its terms, credit history, and real-time risk signals. Contract Intelligence extracts what was sold; Collection Intelligence ensures it gets collected — with alerts if any obligation drifts off-track." },
    { question: "Which systems does Recouply integrate with?", answer: "Stripe, QuickBooks, NetSuite, Salesforce, HubSpot, Google Drive, Google Sheets, Microsoft 365, email, REST API, webhooks, and CSV — synchronized bidirectionally." },
    { question: "Is Recouply enterprise-ready?", answer: "Yes. SOC 2 ready architecture, SSO, role-based access, custom roles, approval workflows, audit logs, multi-entity support, and an API-first foundation." },
  ];

  return (
    <MarketingLayout>
      <SEOHead
        title="Recouply · The Order to Cash Operating Model"
        description="The Order to Cash Operating Model for small businesses and finance teams. Offer customer credit terms to grow revenue while Recouply.ai manages collections and risk with direct Stripe and QuickBooks integration."
        keywords="small business accounts receivable automation, offer customer credit terms, stripe collections automation, quickbooks accounts receivable, order to cash operating model, revenue intelligence platform, ai collections and risk management"
        canonical="https://recouply.ai"
        structuredData={generateFAQSchema(homeFaqs)}
      />
      <O2CHomeHero />
      <SmallBusinessPlatformSection />
      <ThreeWaysSection />
      <Suspense fallback={null}>
        <RevenueJourney />
        <ContractIntelligenceSection />
        <CollectabilityAssuranceSection />
        <CollectionIntelligenceSection />
        <CustomAppsIntroSection id="custom-applications" />
        <AppExamplesSection />
        <BuildVsBuySection />
        <TechAndSecuritySection />
        <ExecutiveDashboardSection />
        <AIRecommendationsSection />
        <EnterpriseFeaturesSection />
        <IntegrationsShowcase />
        <CustomerResultsMetrics />
        <UseCaseCTA />
        <PlatformReminder />
        <FAQAccordion />
        <O2CFinalCTA />
      </Suspense>
    </MarketingLayout>
  );
};

export default Home;
