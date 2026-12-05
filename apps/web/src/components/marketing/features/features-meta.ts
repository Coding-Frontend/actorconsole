import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  CalendarDays,
  DollarSign,
  FileText,
  Search,
  TrendingUp,
  ListChecks,
} from "lucide-react";

export type FeatureMeta = {
  id: string;
  number: string;
  icon: LucideIcon;
  title: string;
  body: string;
  tags: readonly string[];
  /** The guide that explains this feature step by step. */
  docsHref: string;
  /** Real product screenshot (public data only, no account details). */
  screenshot?: { src: string; alt: string; width: number; height: number };
};

/**
 * The single source of truth for the marketing feature register.
 * The homepage and features page consume this list so copy and plan labels
 * stay consistent between routes.
 */
export const demandKdMeta = {
  id: "demand-kd",
  number: "01",
  icon: Search,
  title: "Store research & keyword watchlist",
  body: "Search Apify Store listings, inspect available demand and competition signals, and save keywords to revisit from your workspace.",
  tags: ["Store search", "Difficulty signals", "Saved keywords"],
  docsHref: "/docs/research",
  screenshot: {
    src: "/images/product/keyword-research.webp",
    alt: "Keyword research for “google maps”: 20 Store results, keyword difficulty 100/100 and a 14.3% repeat-use signal",
    width: 1456,
    height: 820,
  },
} satisfies FeatureMeta;

export const aiCopyMeta = {
  id: "ai-listing-studio",
  number: "02",
  icon: FileText,
  title: "AI listing studio",
  body: "Generate reviewed title and description proposals from Actor listing context before publishing any change. Store categories remain Apify-managed.",
  tags: ["AI copy", "Review before publish", "Listing context"],
  docsHref: "/docs/ai-listing-studio",
} satisfies FeatureMeta;

export const smartPricingMeta = {
  id: "smart-pricing",
  number: "03",
  icon: DollarSign,
  title: "Smart pricing",
  body: "Compare live Store listings, review a transparent median recommendation, and prepare the Apify pay-per-event configuration before publishing.",
  tags: ["Pay per event", "Live competitors", "Manual approval"],
  docsHref: "/docs/pricing",
} satisfies FeatureMeta;

export const scheduledPublishingMeta = {
  id: "scheduled-publishing",
  number: "04",
  icon: CalendarDays,
  title: "Publishing schedules",
  body: "Publish ordered Actor queues daily while respecting Apify limits and preserving run history.",
  tags: ["Publishing queue", "Daily window", "Run history"],
  docsHref: "/docs/schedules-automation",
} satisfies FeatureMeta;

export const actorLifecycleMeta = {
  id: "actor-lifecycle",
  number: "05",
  icon: ListChecks,
  title: "Actor publishing & lifecycle",
  body: "Check publishing readiness and change maintenance or deprecated status for selected Actors.",
  tags: ["Publishing", "Readiness checks", "Bulk status changes"],
  docsHref: "/docs/bulk-publishing",
} satisfies FeatureMeta;

export const usageAnalyticsMeta = {
  id: "usage-analytics",
  number: "06",
  icon: BarChart3,
  title: "Usage-cost analytics",
  body: "Understand the Apify platform costs incurred by each actor, with run totals and time-window comparisons.",
  tags: ["Usage costs", "Per-actor breakdown", "Trend charts"],
  docsHref: "/docs/analytics-usage-costs",
} satisfies FeatureMeta;

export const revenueAnalyticsMeta = {
  id: "revenue-analytics",
  number: "07",
  icon: TrendingUp,
  title: "Revenue & profit reporting",
  body: "Compare creator revenue with Actor costs by day and Actor. Profit and margin appear when the selected period has both monetization and cost data from Apify.",
  tags: ["Creator revenue", "Actor profit", "Data coverage shown"],
  docsHref: "/docs/profitability",
} satisfies FeatureMeta;

export const featureMeta = [
  demandKdMeta,
  aiCopyMeta,
  smartPricingMeta,
  scheduledPublishingMeta,
  actorLifecycleMeta,
  usageAnalyticsMeta,
  revenueAnalyticsMeta,
] as const satisfies readonly FeatureMeta[];

export type FeatureStage = {
  id: "research" | "improve" | "ship" | "measure";
  number: string;
  label: string;
  title: string;
  intro: string;
  features: readonly FeatureMeta[];
};

/** The seven features grouped by the job a builder is doing. */
export const featureStages: readonly FeatureStage[] = [
  {
    id: "research",
    number: "01",
    label: "Research",
    title: "Find the demand",
    intro:
      "See what people search for in the Apify Store and how crowded each niche is before you build.",
    features: [demandKdMeta],
  },
  {
    id: "improve",
    number: "02",
    label: "Improve",
    title: "Sharpen the listing",
    intro:
      "Get reviewed copy and a transparent price for each Actor. Nothing changes until you approve it.",
    features: [aiCopyMeta, smartPricingMeta],
  },
  {
    id: "ship",
    number: "03",
    label: "Ship",
    title: "Publish on schedule",
    intro:
      "Queue Actors for publishing in a daily window, and change maintenance or deprecated status in bulk.",
    features: [scheduledPublishingMeta, actorLifecycleMeta],
  },
  {
    id: "measure",
    number: "04",
    label: "Measure",
    title: "Know what pays",
    intro: "Compare what each Actor costs to run with the creator revenue it brings in.",
    features: [usageAnalyticsMeta, revenueAnalyticsMeta],
  },
];
