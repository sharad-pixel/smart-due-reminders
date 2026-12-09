const BRAND_SUFFIX = " | Recouply.ai";

/** Explicit 30–60 character search titles; no silent truncation. */
export const BLOG_SEO_TITLES: Record<string, string> = {
  "celebrate-cash": `Why Cash Collection Deserves Celebration${BRAND_SUFFIX}`,
  "power-of-outreach": `Automated Payment Reminders for AR${BRAND_SUFFIX}`,
  "cash-leakage": `How Finance Teams Lose Cash${BRAND_SUFFIX}`,
  "future-of-ai-in-collections": `The Future of AI in Collections${BRAND_SUFFIX}`,
  "revenue-does-not-equal-cash-flow": `Revenue vs. Cash Flow for Finance${BRAND_SUFFIX}`,
  "rise-of-collections-intelligence": `Revenue Intelligence Platforms Explained${BRAND_SUFFIX}`,
  "timing-matters-more-than-tone": `Payment Reminder Timing vs. Tone${BRAND_SUFFIX}`,
  "engagement-as-credit-signal": `Customer Engagement as a Credit Signal${BRAND_SUFFIX}`,
  "hidden-cost-of-delayed-payments": `The True Cost of Late Payments${BRAND_SUFFIX}`,
  "data-trust-in-ar-automation": `Data Trust in AR Automation${BRAND_SUFFIX}`,
  "spreadsheets-to-systems-of-record": `From Spreadsheets to AR Systems${BRAND_SUFFIX}`,
  "predictive-collections-revenue-risk": `Predictive Collections & Revenue Risk${BRAND_SUFFIX}`,
  "next-generation-ar-teams": `Human and AI Accounts Receivable Teams${BRAND_SUFFIX}`,
  "death-of-traditional-collections": `Traditional Collections & Revenue Intelligence${BRAND_SUFFIX}`,
  "set-it-and-forget-it-automation": `Collections Automation with Human Approval${BRAND_SUFFIX}`,
  "risk-as-a-real-time-operational-system": `Real-Time Revenue Risk Operations${BRAND_SUFFIX}`,
  "why-collections-needs-a-crm": `Collections Systems and Revenue Intelligence${BRAND_SUFFIX}`,
  "hidden-cost-of-contract-oversight": `Contract Oversight and Revenue Leakage${BRAND_SUFFIX}`,
  "every-revenue-problem-starts-with-a-contract": `Contract-to-Cash Revenue Intelligence${BRAND_SUFFIX}`,
  "order-forms-as-structured-data": `Order Forms as Structured Data${BRAND_SUFFIX}`,
  "reactive-revenue-operations-costing-millions": `Proactive Revenue Operations${BRAND_SUFFIX}`,
  "from-ocr-to-revenue-intelligence": `From OCR to Revenue Intelligence${BRAND_SUFFIX}`,
  "next-era-of-finance-transformation": `The Next Era of Finance Transformation${BRAND_SUFFIX}`,
  "from-spreadsheet-to-business-application": `From Spreadsheet to Business Application${BRAND_SUFFIX}`,
  "ai-changing-economics-of-custom-business-software": `AI and Custom Business Software Economics${BRAND_SUFFIX}`,
  "build-vs-buy-wrong-question-modern-finance": `Build, Buy, or Compose Finance Systems${BRAND_SUFFIX}`,
  "missing-layer-in-finance-transformation": `The Finance Operational Application Layer${BRAND_SUFFIX}`,
  "erp-shouldnt-solve-every-finance-problem": `When ERP Workflows Need a Connected App${BRAND_SUFFIX}`,
  "raci-and-raid-shouldnt-live-in-spreadsheets": `RACI and RAID Beyond Spreadsheets${BRAND_SUFFIX}`,
  "order-to-cash-perfect-candidate-purpose-built-applications": `O2C and Purpose-Built Applications${BRAND_SUFFIX}`,
  "finance-transformation-stack-of-the-future": `The Future Finance Transformation Stack${BRAND_SUFFIX}`,
  "finance-teams-becoming-application-builders": `Finance Teams as Application Builders${BRAND_SUFFIX}`,
  "accounts-receivable-aging-report-template": `Free AR Aging Report Template${BRAND_SUFFIX}`,
};

export const getBlogSeoTitle = (slug: string, fallback: string) =>
  BLOG_SEO_TITLES[slug] ?? fallback;

const shortenAtWord = (value: string, max = 160) => {
  if (value.length <= max) return value;
  const shortened = value.slice(0, max - 1);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 80 ? lastSpace : max - 1).trim().replace(/[.,;:!?—-]+$/, "")}.`;
};

/** Keep descriptions specific to the article while enforcing the audit's 110–160 range. */
export const getBlogSeoDescription = (description: string, excerpt: string) => {
  const candidates = [description, excerpt].map((value) => value.replace(/\s+/g, " ").trim());
  const complete = candidates.find((value) => value.length >= 110 && value.length <= 160);
  if (complete) return complete;

  let value = shortenAtWord(candidates[1].length >= 100 ? candidates[1] : candidates[0]);
  if (value.length < 110) value = `${value.replace(/\.$/, "")}. Includes finance examples, risks, and practical next steps.`;
  if (value.length > 160) value = shortenAtWord(value);
  return value;
};
