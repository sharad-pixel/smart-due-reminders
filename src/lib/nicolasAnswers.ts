import { PLAN_CONFIGS, CREDITS_PER_INVOICE, CREDIT_PRICING } from "./subscriptionConfig";
import { SMALL_BUSINESS_SETUP } from "./consultingServices";

export interface SupportEntry {
  keywords: string[];
  answer: string;
  confidence: number;
  links?: { label: string; path: string }[];
}

const normalize = (text: string) => text.toLowerCase().replace(/quick\s+books/g, "quickbooks").replace(/[^a-z0-9]+/g, " ").trim();
const contains = (text: string, phrase: string) => (` ${text} `).includes(` ${normalize(phrase)} `);
const pricingLinks = [{ label: "View Pricing", path: "/pricing" }, { label: "Setup Services", path: "/services" }];

export function nicolasPricingAnswer() {
  const plans = [PLAN_CONFIGS.launch, PLAN_CONFIGS.starter, PLAN_CONFIGS.growth, PLAN_CONFIGS.professional];
  return `Platform subscriptions start at $${PLAN_CONFIGS.launch.monthlyPrice}/month. ${plans.map(plan => `${plan.displayName}: $${plan.monthlyPrice}/month with ${plan.creditAllotment} credits`).join("; ")}. Enterprise is custom quoted. Each invoice uses ${CREDITS_PER_INVOICE} credits per calendar month; credits are $${CREDIT_PRICING.prepaidPerCredit.toFixed(2)} prepaid or $${CREDIT_PRICING.overagePerCredit.toFixed(2)} on demand beyond the included allowance. Small Business Setup for Stripe, QuickBooks and compatible tools starts at $${SMALL_BUSINESS_SETUP.startingPrice.toLocaleString("en-US")}, separate from your subscription. O2C Transformation and Custom Business Applications are scoped and quoted separately. Which service or plan would you like to explore?`;
}

export function findNicolasAnswer(question: string, entries: readonly SupportEntry[], history: readonly { role: string; content: string }[] = []) {
  const text = normalize(question);
  const result = (answer: string, links: { label: string; path: string }[] = [], confidence = 1) => ({ answer, links, confidence });
  if (["human help", "contact support", "email support", "speak to someone", "talk to support", "need help from a human", "escalate"].some(phrase => contains(text, phrase))) {
    return result("__ESCALATE__", [], 0);
  }
  const priceIntent = /\b(price|prices|pricing|cost|costs|charge|charges|expensive|affordable)\b/.test(text) || contains(text, "how much");
  const previous = history.filter(message => message.role === "user").slice(-2).map(message => normalize(message.content)).join(" ");
  const context = `${previous} ${text}`;
  if (priceIntent || /\b(plans|subscription)\b/.test(text) && !/\b(cancel|upgrade|downgrade)\b/.test(text)) {
    if (/\b(setup|onboarding)\b/.test(context)) return result(`${SMALL_BUSINESS_SETUP.name} starts at $${SMALL_BUSINESS_SETUP.startingPrice.toLocaleString("en-US")}. It covers Stripe, QuickBooks and other tools compatible with Recouply.ai. Final scope is confirmed before work begins; your platform subscription is separate.`, pricingLinks);
    return result(nicolasPricingAnswer(), pricingLinks);
  }
  if (/\b(popup|popups|tips)\b/.test(text) && /\b(stop|disable|off|hide|turn)\b/.test(text)) {
    return result("Open my settings and turn off Automatic popups to stop page tips and the welcome tour while keeping chat available. You can also change this in Profile under Account Setup.", [{ label: "Profile", path: "/profile" }]);
  }
  if (/^(hi|hello|hey|thanks|thank you)$/.test(text)) return result("Hi! I can help with plans and setup services, importing invoices, Stripe or QuickBooks, contracts, usage and outreach. What would you like to know?", pricingLinks);
  // Keywords are alternative ways to ask, not requirements to mention every synonym.
  // Whole-word/phrase matching prevents accidental matches such as 'hi' in 'this'.
  let best: { entry: SupportEntry; score: number } | undefined;
  for (const entry of entries) {
    const matches = entry.keywords.filter(keyword => contains(text, keyword));
    if (!matches.length) continue;
    const specificity = Math.max(...matches.map(keyword => normalize(keyword).split(" ").length));
    const score = specificity * 10 + matches.length + entry.confidence;
    if (!best || score > best.score) best = { entry, score };
  }
  if (best) return result(best.entry.answer, best.entry.links ?? [], best.entry.confidence);
  return result("Could you tell me which part you mean—pricing, Stripe or QuickBooks setup, invoices, contracts, or outreach? If something is failing, share what you were doing and the message you saw. I can guide you or help you contact support.", [{ label: "Knowledge Base", path: "/knowledge-base" }, { label: "Contact Support", path: "/contact" }], 0.2);
}