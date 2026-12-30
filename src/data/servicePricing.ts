export interface ServicePriceInfo {
  price: number;
  formatted: string;
  billingLabel: string;
  whopPlanId: string;
}

const DEFAULT_WHOP_PLAN_ID = "plan_xljCJ317nWVoe";

export const SERVICE_PRICING: Record<string, ServicePriceInfo> = {
  "amazon-account-creation": { price: 100, formatted: "$100", billingLabel: "One-Time", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "amazon-ppc-management": { price: 399, formatted: "$399", billingLabel: "/ Month", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "fba-store-automation": { price: 999, formatted: "$999", billingLabel: "Onboarding", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "amazon-product-hunting": { price: 149, formatted: "$149", billingLabel: "One-Time", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "a-plus-content": { price: 199, formatted: "$199", billingLabel: "Per Listing", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "brand-approvals": { price: 349, formatted: "$349", billingLabel: "Starting", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "amazon-wholesale-fba": { price: 799, formatted: "$799", billingLabel: "Onboarding", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "amazon-private-label": { price: 1299, formatted: "$1,299", billingLabel: "Launch", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "trademark-brand-registry": { price: 500, formatted: "$500", billingLabel: "USPTO + BR", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "wyoming-llc": { price: 500, formatted: "$500", billingLabel: "All-Inclusive", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "florida-llc": { price: 550, formatted: "$550", billingLabel: "All-Inclusive", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "texas-llc": { price: 650, formatted: "$650", billingLabel: "All-Inclusive", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "stripe-account-setup": { price: 100, formatted: "$100", billingLabel: "Verified", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "wise-account-setup": { price: 100, formatted: "$100", billingLabel: "Verified", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "payoneer-account-setup": { price: 100, formatted: "$100", billingLabel: "Verified", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "airwallex-account-setup": { price: 100, formatted: "$100", billingLabel: "Verified", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "chase-bank-setup": { price: 1500, formatted: "$1,500", billingLabel: "Tier-1 US", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "bank-of-america-setup": { price: 1500, formatted: "$1,500", billingLabel: "Tier-1 US", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "amazon-brand-registry": { price: 500, formatted: "$500", billingLabel: "USPTO + BR", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "brand-storefront-design": { price: 299, formatted: "$299", billingLabel: "One-Time", whopPlanId: DEFAULT_WHOP_PLAN_ID },
  "test-1-usd": { price: 1, formatted: "$1.00", billingLabel: "Test", whopPlanId: DEFAULT_WHOP_PLAN_ID },
};

export function getServicePrice(slug: string): ServicePriceInfo {
  return (
    SERVICE_PRICING[slug] || {
      price: 299,
      formatted: "$299",
      billingLabel: "Package",
      whopPlanId: DEFAULT_WHOP_PLAN_ID,
    }
  );
}
