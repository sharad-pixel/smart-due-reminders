/**
 * Free-signup positioning: every account is free to create and keep, and
 * credits are pre-purchased for AI features because those carry third-party costs.
 * Marketing, signup, pricing and the support assistant all read their wording here.
 */
import { CREDIT_PRICING } from "./subscriptionConfig";

/** Monthly plans are optional AI-credit bundles; free signup never requires one. */
export const SHOW_MONTHLY_PLANS = true;

const perCredit = `$${CREDIT_PRICING.prepaidPerCredit.toFixed(2)}`;

export const FREE_SIGNUP = {
  cta: "Get Started Free",
  headline: "Sign up free. Pre-purchase credits for the AI you use.",
  line: "Every Recouply.ai account is free to create and keep. No monthly plan is required and no card is needed to sign up.",
  creditsLine: `AI features run on outside AI services that charge for every use, so you pre-purchase credits for them at ${perCredit} per credit.`,
  plansLine: "Monthly plans are optional bundles of AI credits; invoice and live-contract tracking is free.",
  banner: "Recouply.ai is free to use.",
  bannerDetail: "We only charge for AI features, because those are costs we pay to outside AI providers.",
  short: "Free to sign up · No card required · Pre-purchase credits for AI features",
  prepaidPerCredit: perCredit,
} as const;

/**
 * A free account keeps workspace access with no time limit. Only a failed
 * payment on a paid subscription (past_due) locks the workspace.
 */
export function hasWorkspaceAccess(profile: { subscription_status?: string | null } | null | undefined): boolean {
  if (!profile) return false;
  return profile.subscription_status !== "past_due";
}
