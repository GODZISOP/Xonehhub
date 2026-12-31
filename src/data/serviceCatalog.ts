export interface CoreServicePillar {
  id: string;
  slug: string;
  number: string;
  category: "Amazon Growth" | "US Corporate" | "Bank Account Creation";
  title: string;
  shortName: string;
  tagline: string;
  image: string;
  highlight: string;
  tags: string[];
  capabilities: string[];
  isHub: boolean;
  subSlugs?: string[];
}

export interface ServiceHubGroup {
  title: string;
  description: string;
  slugs: string[];
  featuredSlug?: string;
}

export interface ServiceHubDetail {
  slug: string;
  number: string;
  category: "Amazon Growth" | "US Corporate" | "Bank Account Creation";
  badge: string;
  title: string;
  tagline: string;
  summary: string;
  heroImage: string;
  highlights: string[];
  metrics: { value: string; label: string }[];
  groups: ServiceHubGroup[];
  faqs: { question: string; answer: string }[];
}

export const CORE_SERVICES: CoreServicePillar[] = [
  {
    id: "amazon-account-creation",
    slug: "amazon-account-creation",
    number: "01",
    category: "Amazon Growth",
    title: "Amazon Account Creation",
    shortName: "ACCOUNT CREATION",
    tagline:
      "End-to-end verified Amazon Seller Central registration & Section 3 safeguard.",
    image: "/images/amazon-account-creation.jpg",
    highlight: "Guaranteed Setup",
    tags: ["Seller Central", "Document Audit", "W-8BEN Tax"],
    capabilities: [
      "Character-by-character pre-submission audit",
      "Utility bill & bank statement alignment",
      "Live video verification coaching",
    ],
    isHub: false,
  },
  {
    id: "account-management",
    slug: "account-management",
    number: "02",
    category: "Amazon Growth",
    title: "Account Management",
    shortName: "ACCOUNT MGMT",
    tagline:
      "Complete Wholesale FBA, Private Label launch, A+ Content, PPC ads, and product sourcing.",
    image: "/images/amazon-wholesale-fba.jpg",
    highlight: "Wholesale & Private Label",
    tags: ["Wholesale FBA", "Private Label", "PPC & A+ Content"],
    capabilities: [
      "Wholesale Account Management & BuyBox scaling",
      "Private Label launch (A+ Content, PPC, Product Hunting)",
      "Hands-free FBA store operations & daily health checks",
    ],
    isHub: true,
    subSlugs: [
      "amazon-wholesale-fba",
      "amazon-private-label",
      "a-plus-content",
      "amazon-ppc-management",
      "amazon-product-hunting",
      "fba-store-automation",
    ],
  },
  {
    id: "bank-account-creation",
    slug: "bank-account-creation",
    number: "03",
    category: "Bank Account Creation",
    title: "Bank Account Creation",
    shortName: "BANKING SETUP",
    tagline:
      "Verified US physical banks and global payment gateways for international founders.",
    image: "/images/stripe-account-setup.jpg",
    highlight: "US & Global Banking",
    tags: ["Stripe & Wise", "Payoneer & Airwallex", "Chase & Bank of America"],
    capabilities: [
      "Stripe, Wise, Payoneer & Airwallex verified setup",
      "Physical US Chase & Bank of America business accounts",
      "Direct Amazon Seller Central payout alignment",
    ],
    isHub: true,
    subSlugs: [
      "stripe-account-setup",
      "wise-account-setup",
      "payoneer-account-setup",
      "airwallex-account-setup",
      "chase-bank-setup",
      "bank-of-america-setup",
    ],
  },
  {
    id: "llc-formation",
    slug: "llc-formation",
    number: "04",
    category: "US Corporate",
    title: "LLC Formation",
    shortName: "LLC FORMATION",
    tagline:
      "All-inclusive US LLC registration, IRS EIN without SSN, registered agent, and BOI filing.",
    image: "/images/wyoming-llc.jpg",
    highlight: "WY • FL • TX",
    tags: ["Wyoming LLC", "Florida LLC", "Texas LLC"],
    capabilities: [
      "Wyoming, Florida & Texas state filing included",
      "IRS Federal EIN without SSN or US visit",
      "1-year Registered Agent, US address & BOI compliance",
    ],
    isHub: true,
    subSlugs: ["wyoming-llc", "florida-llc", "texas-llc"],
  },
  {
    id: "brand-approvals",
    slug: "brand-approvals",
    number: "05",
    category: "Amazon Growth",
    title: "Brand Approval",
    shortName: "BRAND APPROVAL",
    tagline:
      "Official Amazon brand approvals and category ungating with verified distributor invoices.",
    image: "/images/brand-approvals.jpg",
    highlight: "Official LOA & Invoices",
    tags: ["Letter of Authorization", "Paid Invoices", "Seller Central Ungating"],
    capabilities: [
      "Official Letter of Authorization (LOA) & invoices",
      "20% to 70% profit margin brand tiers",
      "Complete Seller Central ungating submission",
    ],
    isHub: false,
  },
  {
    id: "trademark-brand-registry",
    slug: "trademark-brand-registry",
    number: "06",
    category: "Amazon Growth",
    title: "Trademark & Brand Registry",
    shortName: "TRADEMARK & BR",
    tagline:
      "Official USPTO trademark filing with rapid serial number and Amazon Brand Registry enrollment.",
    image: "/images/trademark-brand-registry.jpg",
    highlight: "USPTO + Brand Registry",
    tags: ["USPTO Filing", "Logo & Wordmark", "Hijack Protection"],
    capabilities: [
      "Official USPTO trademark filing (Logo & Wordmark)",
      "Serial number issued in 2–3 business days",
      "Instant Amazon Brand Registry & A+ Content unlock",
    ],
    isHub: false,
  },
];

export const PARENT_SERVICE_HUBS: ServiceHubDetail[] = [
  {
    slug: "llc-formation",
    number: "04",
    category: "US Corporate",
    badge: "US Corporate Structuring",
    title: "US LLC Formation",
    tagline:
      "Form your official US company remotely from anywhere in the world — choose Wyoming, Florida, or Texas.",
    summary:
      "We register your US LLC end-to-end with state filing, 1-year Registered Agent, commercial US business address, IRS Federal EIN without SSN, Operating Agreement, and FinCEN BOI compliance.",
    heroImage: "/images/wyoming-llc.jpg",
    highlights: [
      "No US visa, travel, or SSN required",
      "IRS Federal EIN & Operating Agreement included",
      "1-year Registered Agent & commercial US address",
      "Ready for Amazon US, Stripe & US Business Banking",
    ],
    metrics: [
      { value: "3", label: "Premier US States" },
      { value: "0%", label: "Personal State Tax" },
      { value: "2–5 Days", label: "State Filing Speed" },
      { value: "100%", label: "Remote Setup" },
    ],
    groups: [
      {
        title: "Choose Your Formation State",
        description:
          "Open any state option below to inspect its complete benefits, timeline, and filing package.",
        slugs: ["wyoming-llc", "florida-llc", "texas-llc"],
      },
    ],
    faqs: [
      {
        question: "Which US state is best for international Amazon sellers?",
        answer:
          "Wyoming is our most popular recommendation for non-residents thanks to strong privacy, minimal annual fees, and 0% state income tax. Florida and Texas are ideal if you want East Coast or central US FBA logistics and port hubs.",
      },
      {
        question: "Do I need a US visa or SSN to form a US LLC?",
        answer:
          "No. We handle the state registration, IRS Federal EIN application, registered agent, and US business address 100% remotely without needing a US visa or SSN.",
      },
      {
        question: "Can I use this LLC to open Stripe, Wise, and Amazon Seller Central?",
        answer:
          "Yes. Every formation comes with certified state articles, federal EIN, and a customized Operating Agreement ready for Amazon US, Stripe, Wise, Mercury, and physical US banks.",
      },
    ],
  },
  {
    slug: "bank-account-creation",
    number: "03",
    category: "Bank Account Creation",
    badge: "US & Global Banking",
    title: "Bank Account Creation",
    tagline:
      "Verified global payment wallets and tier-1 physical US business bank accounts built for Amazon & e-commerce.",
    summary:
      "Choose from multi-currency payment gateways (Stripe, Wise, Payoneer, Airwallex) or physical tier-1 US commercial banks (Chase Bank, Bank of America) with full compliance and remote onboarding.",
    heroImage: "/images/stripe-account-setup.jpg",
    highlights: [
      "Global gateways & physical US banks under one roof",
      "Amazon Seller Central deposit method alignment",
      "100% remote compliance & document pre-vetting",
      "Zero rolling reserve headaches on physical banks",
    ],
    metrics: [
      { value: "6", label: "Banking Options" },
      { value: "135+", label: "Supported Currencies" },
      { value: "100%", label: "Remote Onboarding" },
      { value: "Verified", label: "KYC Compliance" },
    ],
    groups: [
      {
        title: "Digital Gateways & Multi-Currency Wallets",
        description:
          "Fast online setup for collecting global card payments and receiving Amazon marketplace payouts.",
        slugs: [
          "stripe-account-setup",
          "wise-account-setup",
          "payoneer-account-setup",
          "airwallex-account-setup",
        ],
      },
      {
        title: "Tier-1 Physical US Business Banks",
        description:
          "Direct branch-backed US commercial accounts for serious volume sellers and enterprise founders.",
        slugs: ["chase-bank-setup", "bank-of-america-setup"],
      },
    ],
    faqs: [
      {
        question: "What is the difference between digital wallets and physical US banks?",
        answer:
          "Digital platforms like Stripe, Wise, Payoneer, and Airwallex are ideal for quick multi-currency payouts and online card acceptance. Physical US banks like Chase and Bank of America provide tier-1 stability, high-limit corporate cards, and global wires with minimal holds.",
      },
      {
        question: "Can I open these accounts from Pakistan or outside the US?",
        answer:
          "Yes. Our banking specialists handle documentation alignment, corporate structuring, and remote onboarding for international non-resident founders.",
      },
    ],
  },
  {
    slug: "account-management",
    number: "02",
    category: "Amazon Growth",
    badge: "Full-Stack Amazon Operations",
    title: "Account Management",
    tagline:
      "Complete Wholesale Account Management and Private Label brand execution — including A+ Content, PPC, and Product Hunting.",
    summary:
      "Whether you want hands-free Amazon Wholesale FBA operations or a complete Private Label brand launch from scratch, our specialists manage sourcing, listings, advertising, and daily Seller Central health.",
    heroImage: "/images/amazon-wholesale-fba.jpg",
    highlights: [
      "Wholesale FBA & Direct Brand Purchasing",
      "Full Private Label Brand Launch from Scratch",
      "Dedicated A+ Content, PPC Ads & Product Hunting",
      "Daily BuyBox monitoring & account health protection",
    ],
    metrics: [
      { value: "A–Z", label: "Store Management" },
      { value: "3x–8x", label: "Target PPC ROAS" },
      { value: "Daily", label: "Health Monitoring" },
      { value: "Dedicated", label: "Growth Team" },
    ],
    groups: [
      {
        title: "Wholesale & Hands-Free Operations",
        description:
          "End-to-end brand purchasing, shipment prep plans, and daily BuyBox management.",
        slugs: ["amazon-wholesale-fba", "fba-store-automation"],
      },
      {
        title: "Private Label Management & Growth Services",
        description:
          "Full brand creation plus specialized A+ Content, Amazon PPC Advertising, and Product Hunting & Sourcing.",
        featuredSlug: "amazon-private-label",
        slugs: [
          "amazon-private-label",
          "a-plus-content",
          "amazon-ppc-management",
          "amazon-product-hunting",
        ],
      },
    ],
    faqs: [
      {
        question: "Should I choose Wholesale Account Management or Private Label Management?",
        answer:
          "Wholesale focuses on selling established, high-demand brands with existing traffic for quicker cash flow. Private Label builds your own proprietary brand asset from scratch using custom sourcing, A+ Content, and PPC ranking.",
      },
      {
        question: "Can I hire just A+ Content, PPC Ads, or Product Hunting separately?",
        answer:
          "Yes! Click into any specialized service above to view what's included and proceed directly to checkout.",
      },
    ],
  },
];

export function getServiceHubBySlug(slug: string): ServiceHubDetail | undefined {
  const clean = slug.toLowerCase().trim();
  return PARENT_SERVICE_HUBS.find((h) => h.slug === clean);
}
