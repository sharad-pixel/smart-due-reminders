export type PlatformAudience = "small-business" | "mid-size" | "enterprise";

export const HERO_NAVIGATION_MODE = "manual" as const;
export const nextOffering = (current: number, direction: number, count: number) =>
  (current + direction + count) % count;

/** Brand line for the small-business audience, shared by every page that speaks to it. */
export const SMALL_BUSINESS_BRAND_LINE = "Don't Get Left Behind by the Competition";
export const SMALL_BUSINESS_BRAND_SUPPORT =
  "Get the same AI-powered revenue tools larger companies rely on, sized and priced for a small business.";

export const PLATFORM_AUDIENCES = {
  "small-business": {
    label: "Small Business",
    tagline: SMALL_BUSINESS_BRAND_LINE,
    title: "Offer Credit Terms. Grow Revenue. Manage Collections & Risk.",
    highlight: "Grow Revenue.",
    summary: "Win customers with flexible credit terms. Connect Stripe and QuickBooks, automate collections, and monitor credit risk — with Revenue Intelligence that keeps you in control of your receivables.",
    sectionTitle: "Revenue Intelligence for Small Business",
    sectionSummary: SMALL_BUSINESS_BRAND_SUPPORT + " Extend terms without adding hours of manual follow-up. Keep invoicing in Stripe or QuickBooks while Recouply.ai brings risk, outreach, replies, and payments into one view.",
    features: ["Direct Stripe & QuickBooks Sync", "Automated Collections", "Credit & Risk Intelligence", "Customer Payment Portal"],
    focus: "Credit terms, less manual chasing, and clear cash-flow visibility.",
  },
  "mid-size": {
    label: "Mid-Size",
    tagline: "",
    title: "Scale Your Receivables. Align Your Teams. Protect Cash Flow.",
    highlight: "Protect Cash Flow.",
    summary: "Bring growing finance teams together around customer risk, collections workflows, and payment visibility. Connect your existing systems and coordinate account ownership with shared Revenue Intelligence.",
    sectionTitle: "Revenue Intelligence for Growing Finance Teams",
    sectionSummary: "Coordinate collections across your finance team with shared account context, prioritized follow-ups, task ownership, and aging visibility — while your existing systems remain the source of record.",
    features: ["Shared Account Intelligence", "Team Tasks & Ownership", "Collections Workflows", "Aging & Cash-Flow Visibility"],
    focus: "Team coordination, repeatable follow-ups, and portfolio-level risk visibility.",
  },
  enterprise: {
    label: "Enterprise",
    tagline: "",
    title: "Connect Revenue Operations. Strengthen Controls. See the Risk.",
    highlight: "Strengthen Controls.",
    summary: "Connect Revenue Intelligence across contracts, receivables, and collections around the systems your finance teams already use. Prioritize exposure with account-level context, controlled workflows, and executive visibility.",
    sectionTitle: "Revenue Intelligence Around Your Existing Systems",
    sectionSummary: "Connect contract terms, receivables, customer activity, and risk signals. Pair the platform with O2C Transformation or purpose-built applications when your operating model needs additional workflows and controls.",
    features: ["Contract & Collections Intelligence", "Role-Based Access", "Audit Trails", "Executive Risk Visibility"],
    focus: "Revenue exposure, operating controls, and cross-functional visibility.",
  },
} as const;

export const AUDIENCE_IDS: PlatformAudience[] = ["small-business", "mid-size", "enterprise"];