import type { LucideIcon } from "lucide-react";
import { BarChart3, Columns2, TrendingUp } from "lucide-react";

export type FreeTool = {
  href: string;
  icon: LucideIcon;
  title: string;
  body: string;
};

/** Public tools anyone can use without an account or an Apify connection. */
export const FREE_TOOLS: readonly FreeTool[] = [
  {
    href: "/research",
    icon: TrendingUp,
    title: "Actor discovery & trends",
    body: "Find public Actors, compare Store demand and research competitors.",
  },
  {
    href: "/builders",
    icon: BarChart3,
    title: "Builder leaderboard",
    body: "Builders by estimated creator revenue, portfolios, users and runs.",
  },
  {
    href: "/actors/compare",
    icon: Columns2,
    title: "Compare Actors",
    body: "Users, runs, pricing and demand trends, side by side.",
  },
];
