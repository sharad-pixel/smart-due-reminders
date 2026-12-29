/**
 * Recouply.ai commercial configuration.
 *
 * Every account is free to create and keep. Monthly plans are optional bundles
 * of monthly AI credits; they are not workspace-access requirements.
 * Invoice and live-contract tracking is free. Credits pay only for AI/OCR work.
 *
 * Plans: Launch $49 / 50 credits, Starter $99 / 150, Growth $299 / 500,
 * Professional $699 / 1,500. Annual billing retains a 20% discount.
 * Legacy price IDs remain only for grandfathering and historical reconciliation.
 */

// ============================================================================
// STRIPE PRICE IDs
// ============================================================================

export const STRIPE_PRICES = {
  monthly: {
    // v2 (new credit-economy plans — active for new signups)
    launch: 'price_1TrL2gBfb0dWgtCDqxf6ri8d',         // $49/mo
    starter: 'price_1TfDx7Bfb0dWgtCDNkLduVxc',        // $99/mo
    growth: 'price_1TfDx9Bfb0dWgtCDp94E6iNn',         // $299/mo
    professional: 'price_1TfDxBBfb0dWgtCD4ObmfoEW',   // $699/mo
    // v1 legacy (grandfathered — checkout no longer points here)
    solo_pro: 'price_1SvLJHBfb0dWgtCDMHCSyVWo',       // $49/mo legacy
  },
  annual: {
    launch: 'price_1TrL86Bfb0dWgtCDIuq2l6Rq',         // $470.40/yr
    starter: 'price_1TfDx8Bfb0dWgtCDCnnclvGu',        // $950.40/yr
    growth: 'price_1TfDxABfb0dWgtCDt6aAIuH9',         // $2,870.40/yr
    professional: 'price_1TfDxDBfb0dWgtCDNjPFUgaG',   // $6,710.40/yr
    solo_pro: 'price_1SvLJMBfb0dWgtCDxlaprYD9',       // legacy
  },
  // Legacy v1 platform prices retained for grandfathering only:
  legacyMonthly: {
    starter: 'price_1ScbGXBfb0dWgtCDpDqTtrC7',
    growth: 'price_1ScbGbBfb0dWgtCDLjXblCw4',
    professional: 'price_1ScbGeBfb0dWgtCDrtiXDKiJ',
  },
  legacyAnnual: {
    starter: 'price_1ScbGZBfb0dWgtCDvfg6hyy6',
    growth: 'price_1ScbGcBfb0dWgtCDQpH6uB7A',
    professional: 'price_1ScbGfBfb0dWgtCDhCxrFPE4',
  },

  invoice: 'price_1SbvzMBqszPdRiQv0AM0GDrv',          // legacy per-invoice $1.99 (deprecated)

  // Team seat add-on
  seat: {
    monthly: 'price_1ScbGhBfb0dWgtCDZukktOuA',        // $75/user/mo
    annual: 'price_1ScbGiBfb0dWgtCDOrLwli7A',         // $720/user/yr
  },

  // AI Smart Ingestion (metered, $1/page on-demand)
  smartIngestion: 'price_1THHe6Bfb0dWgtCDh4iTrzAe',

  // Live Contracts (metered, $5/contract/mo)
  liveContracts: 'price_1TfDxEBfb0dWgtCDuatQBO3l',

  // Recouply Platform Credits — generic wallet top-up (replaces ASC 606-branded SKUs)
  // Prepaid = $0.80/credit (must be purchased before usage). Overage = $1.00/credit (settles usage after the fact).
  creditsPrepaid: 'price_1Tpu82Bfb0dWgtCDze54GhRC',
  creditsOverage: 'price_1Tpu7wBfb0dWgtCDPN5v2Igy',
} as const;

export const STRIPE_PRODUCTS = {
  // v2
  launch: 'prod_UeX1XZQFfZGCMF',
  launchAnnual: 'prod_UeX1Oi8BdbpQFU',
  starter: 'prod_UeX15gUYhfTCxs',
  starterAnnual: 'prod_UeX1MQmgcf3OB2',
  growth: 'prod_UeX1TBBTQp8uHZ',
  growthAnnual: 'prod_UeX1gbjN3Pm0In',
  professional: 'prod_UeX1JM6f5lUa2g',
  professionalAnnual: 'prod_UeX13mdZC77FAi',
  liveContracts: 'prod_UeX1TpGXrDCCb3',

  // v1 legacy (grandfathered)
  solo_pro: 'prod_Tt7YjFBzHHYQop',
  solo_proAnnual: 'prod_Tt7Y4h6hvnrUzF',
  legacyStarter: 'prod_TZkmWC1MyKQXpP',
  legacyStarterAnnual: 'prod_TZkm7G0Mg8x9se',
  legacyGrowth: 'prod_TZkmds8B5fChZF',
  legacyGrowthAnnual: 'prod_TZkmtYIr8uLZl8',
  legacyProfessional: 'prod_TZkm0viKFTgHDi',
  legacyProfessionalAnnual: 'prod_TZkmtqnzjaZaoY',

  seat: 'prod_TZkmoqr5xpSBtV',
  seatAnnual: 'prod_TZkmyzUeLp2SmA',
  invoice: 'prod_TZ47dBqm7afkzi',
  smartIngestion: 'prod_UFnEUWvQL0RlJ0',
  creditsPrepaid: 'prod_UpNIt8RGC0aePD',
  creditsOverage: 'prod_UpNJYwUXZrjK96',
} as const;

// ============================================================================
// PRICING CONFIG
// ============================================================================

export const ANNUAL_DISCOUNT_RATE = 0.20;

export const TRIAL_CONFIG = {
  trialDays: 0,
  invoiceLimit: -1,          // legacy field: free invoice tracking is unlimited
  creditLimit: 0,
  defaultPlan: 'launch' as const,
  requirePaymentUpfront: false,
} as const;

/** Unified credit pricing (replaces legacy per-invoice rate). */
export const CREDIT_PRICING = {
  prepaidPerCredit: 0.80,
  overagePerCredit: 1.00,
  currency: 'USD',
} as const;

/** Invoice tracking is free; retained as zero for legacy displays and tests. */
export const CREDITS_PER_INVOICE = 0;

/** Legacy alias: invoice tracking has no per-invoice charge. */
export const INVOICE_PRICING = {
  perInvoice: CREDIT_PRICING.overagePerCredit * CREDITS_PER_INVOICE,
  currency: 'USD',
} as const;

export const SEAT_PRICING = {
  monthlyPrice: 75.00,
  annualPrice: 720.00,
  currency: 'USD',
  ownerIncludedFree: true,
} as const;

export const SMART_INGESTION_PRICING = {
  perPage: 1.00,
  perFile: 1.00,
  creditsPerPage: 1,
  currency: 'USD',
  billingCadence: 'monthly',
  chargeOnApprovalOnly: true,
} as const;

/** Live-contract tracking is free. AI extraction/assessments are charged separately. */
export const LIVE_CONTRACTS_PRICING = {
  pricePerContractPerMonth: 0,
  /** Credits each active contract uses per monthly term. */
  creditsPerContract: 0,
  currency: 'USD',
  includes: ['contract tracking', 'renewal alerts'] as const,
} as const;

export function calculateAnnualPrice(monthlyPrice: number): number {
  return Math.round(monthlyPrice * 12 * (1 - ANNUAL_DISCOUNT_RATE) * 100) / 100;
}

export function calculateEquivalentMonthly(annualPrice: number): number {
  return Math.round((annualPrice / 12) * 100) / 100;
}

export type PlanType =
  | 'free'
  | 'launch'
  | 'solo_pro'        // legacy v1, grandfathered
  | 'starter'
  | 'growth'
  | 'professional'
  | 'enterprise';
export type BillingInterval = 'month' | 'year';

export interface PlanConfig {
  name: string;
  displayName: string;
  monthlyPrice: number;
  annualPrice: number;
  equivalentMonthly: number;
  /** Monthly AI credit allotment included with the optional plan. */
  creditAllotment: number;
  /** Deprecated: invoices are free and unlimited; retained for legacy displays (-1). */
  invoiceLimit: number;
  /** Deprecated: live-contract tracking is free; retained for legacy plan records. */
  includedContracts: number;
  /** Team seats included before $75/seat/mo overage. */
  includedSeats: number;
  perInvoiceRate: number;
  maxAgents: number;
  features: string[];
  highlighted?: boolean;
  legacy?: boolean;
}

const mk = (cfg: Omit<PlanConfig, 'annualPrice' | 'equivalentMonthly' | 'invoiceLimit' | 'perInvoiceRate'> & { perInvoiceRate?: number }): PlanConfig => ({
  ...cfg,
  annualPrice: calculateAnnualPrice(cfg.monthlyPrice),
  equivalentMonthly: calculateEquivalentMonthly(calculateAnnualPrice(cfg.monthlyPrice)),
  invoiceLimit: -1,
  perInvoiceRate: 0,
});

export const PLAN_CONFIGS: Record<Exclude<PlanType, 'free'>, PlanConfig> = {
  launch: mk({
    name: 'launch',
    displayName: 'Launch',
    monthlyPrice: 49,
    creditAllotment: 50,
    includedContracts: 0,
    includedSeats: 1,
    maxAgents: 6,
    features: [
      '50 credits/month included',
      'All 6 AI collection agents',
      'Stripe & QuickBooks integrations',
      'Email campaigns & full automation',
      'Free invoice & live-contract tracking',
      'Additional AI credits: $0.80 pre-paid / $1.00 on-demand',
    ],
  }),
  starter: mk({
    name: 'starter',
    displayName: 'Starter',
    monthlyPrice: 99,
    creditAllotment: 150,
    includedContracts: 0,
    includedSeats: 2,
    maxAgents: 6,
    features: [
      '150 credits/month included',
      'Free invoice & live-contract tracking',
      '2 team seats included',
      'All 6 AI collection agents',
      'Collection intelligence dashboard',
      'Additional AI credits: $0.80 pre-paid / $1.00 on-demand',
    ],
  }),
  growth: mk({
    name: 'growth',
    displayName: 'Growth',
    monthlyPrice: 299,
    creditAllotment: 500,
    includedContracts: 0,
    includedSeats: 5,
    maxAgents: 6,
    highlighted: true,
    features: [
      '500 credits/month included',
      'Free invoice & live-contract tracking',
      '5 team seats included',
      'All 6 AI collection agents',
      'Advanced revenue risk + ECL intelligence',
      'Additional AI credits: $0.80 pre-paid / $1.00 on-demand',
    ],
  }),
  professional: mk({
    name: 'professional',
    displayName: 'Professional',
    monthlyPrice: 699,
    creditAllotment: 1500,
    includedContracts: 0,
    includedSeats: 10,
    maxAgents: 6,
    features: [
      '1,500 credits/month included',
      'Free invoice & live-contract tracking',
      '10 team seats included',
      'All 6 AI collection agents',
      'Priority AI throughput + dedicated CSM',
      'Additional AI credits: $0.80 pre-paid / $1.00 on-demand',
    ],
  }),
  // Legacy — grandfathered only, hidden from checkout UI
  solo_pro: mk({
    name: 'solo_pro',
    displayName: 'Solo Pro (Legacy)',
    monthlyPrice: 49,
    creditAllotment: 25,
    includedContracts: 0,
    includedSeats: 1,
    maxAgents: 6,
    legacy: true,
    features: ['25 credits/month (legacy plan)', 'All 6 AI collection agents'],
  }),
  enterprise: {
    name: 'enterprise',
    displayName: 'Enterprise',
    monthlyPrice: 0,
    annualPrice: 0,
    equivalentMonthly: 0,
    creditAllotment: -1,
    invoiceLimit: -1,
    includedContracts: -1,
    includedSeats: -1,
    perInvoiceRate: 0,
    maxAgents: 6,
    features: [
      'Custom monthly AI credit volume',
      'Free invoice & live-contract tracking',
      'Custom volume pricing',
      'Dedicated account manager + SLA',
      'SSO, audit log export, custom DPA',
      'White-label options',
    ],
  },
};

/** New-signup plans displayed in marketing/checkout (excludes legacy + free). */
export const ACTIVE_PLAN_KEYS: Array<Exclude<PlanType, 'free' | 'solo_pro' | 'enterprise'>> = [
  'launch',
  'starter',
  'growth',
  'professional',
];

export function getPlanByPriceId(priceId: string): { plan: PlanType; interval: BillingInterval } | null {
  for (const [plan, id] of Object.entries(STRIPE_PRICES.monthly)) {
    if (id === priceId) return { plan: plan as PlanType, interval: 'month' };
  }
  for (const [plan, id] of Object.entries(STRIPE_PRICES.annual)) {
    if (id === priceId) return { plan: plan as PlanType, interval: 'year' };
  }
  for (const [plan, id] of Object.entries(STRIPE_PRICES.legacyMonthly)) {
    if (id === priceId) return { plan: plan as PlanType, interval: 'month' };
  }
  for (const [plan, id] of Object.entries(STRIPE_PRICES.legacyAnnual)) {
    if (id === priceId) return { plan: plan as PlanType, interval: 'year' };
  }
  return null;
}

export function getPriceId(
  plan: Exclude<PlanType, 'free' | 'enterprise'>,
  interval: BillingInterval,
): string {
  const bucket = interval === 'year' ? STRIPE_PRICES.annual : STRIPE_PRICES.monthly;
  return (bucket as Record<string, string>)[plan];
}

export function getSeatPriceId(interval: BillingInterval): string {
  return interval === 'year' ? STRIPE_PRICES.seat.annual : STRIPE_PRICES.seat.monthly;
}

export function getInvoicePriceId(): string {
  return STRIPE_PRICES.invoice;
}

export function getLiveContractsPriceId(): string {
  return STRIPE_PRICES.liveContracts;
}

export function getPlanConfig(plan: PlanType): PlanConfig | null {
  if (plan === 'free') return null;
  return PLAN_CONFIGS[plan] || null;
}

export function canAccessFeature(plan: PlanType, feature: string): boolean {
  if (plan === 'enterprise') return true;
  if (plan === 'free') return false;
  const config = PLAN_CONFIGS[plan];
  return config?.features.includes(feature) || false;
}

export function getInvoiceLimit(_plan: PlanType, _isTrial: boolean = false): number {
  return -1; // Invoice tracking is free and is not a plan-credit allowance.
}

export function getMaxAgents(plan: PlanType): number {
  if (plan === 'free') return 6;
  if (plan === 'enterprise') return 6;
  return PLAN_CONFIGS[plan]?.maxAgents ?? 2;
}

export function calculateBillableSeats(activeUsers: number, ownerCount: number = 1): number {
  if (SEAT_PRICING.ownerIncludedFree) {
    return Math.max(0, activeUsers - ownerCount);
  }
  return activeUsers;
}

export function calculateSeatCost(billableSeats: number, interval: BillingInterval = 'month'): number {
  const pricePerSeat = interval === 'year' ? SEAT_PRICING.annualPrice : SEAT_PRICING.monthlyPrice;
  return billableSeats * pricePerSeat;
}

/** Compute Live Contracts monthly charge given an active count and plan allotment. */
export function calculateLiveContractsCost(_activeContracts: number, _plan: PlanType): number {
  return 0; // Live-contract tracking is free; AI work is metered separately.
}

export function formatPrice(amount: number, options?: { showCents?: boolean }): string {
  if (options?.showCents || amount % 1 !== 0) {
    return `$${amount.toFixed(2)}`;
  }
  return `$${Math.round(amount)}`;
}

// ============================================================================
// CREDIT ECONOMICS (plan comparison)
// ============================================================================

/** Effective monthly cost per included credit for a plan, rounded to cents. */
export function costPerCredit(plan: Pick<PlanConfig, 'monthlyPrice' | 'creditAllotment'>): number {
  if (!plan.creditAllotment) return 0;
  return Math.round((plan.monthlyPrice / plan.creditAllotment) * 100) / 100;
}

/** Whole-percent saving per credit versus the entry (Launch) plan; 0 for the base plan. */
export function savingsVsBase(
  plan: Pick<PlanConfig, 'monthlyPrice' | 'creditAllotment'>,
  base: Pick<PlanConfig, 'monthlyPrice' | 'creditAllotment'> = PLAN_CONFIGS.launch,
): number {
  const baseRate = base.monthlyPrice / base.creditAllotment;
  const rate = plan.monthlyPrice / plan.creditAllotment;
  if (!(baseRate > 0) || rate >= baseRate) return 0;
  return Math.round((1 - rate / baseRate) * 100);
}
