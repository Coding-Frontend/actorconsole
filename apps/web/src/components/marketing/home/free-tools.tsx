import Link from "next/link";
import { ArrowUpRight, BarChart3, Calculator, Columns2, SearchCheck, TrendingUp } from "lucide-react";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const tools = [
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
  {
    href: "/tools/pricing",
    icon: Calculator,
    title: "Pricing calculator",
    body: "Model per-result prices, break-even points and margins before publishing.",
  },
  {
    href: "/tools/seo",
    icon: SearchCheck,
    title: "Listing SEO audit",
    body: "Check a public listing's metadata, documentation and clarity.",
  },
] as const;

export function FreeTools() {
  return (
    <HomeGridSection aria-labelledby="home-tools-title">
      <HomeGridRow className="home-grid-intro-row">
        <HomeGridCell className={cn(styles.reveal, "col-span-7 px-6 pb-8 pt-16 sm:px-8 lg:p-12 lg:pb-8")}>
          <p className="home-grid-kicker">Free tools</p>
          <h2
            id="home-tools-title"
            className="font-display-tight text-foreground mt-5 text-[38px] sm:text-[50px]"
          >
            Free tools for every Apify builder.
          </h2>
        </HomeGridCell>
        <HomeGridCell className="col-span-5 flex items-end px-6 pb-8 sm:px-8 lg:p-12 lg:pb-8">
          <p className="text-muted-foreground text-[17px] leading-8">
            Explore the Store, size up competitors and check a listing before you connect your
            Apify account.
          </p>
        </HomeGridCell>
      </HomeGridRow>
      <ul className="grid list-none gap-3 px-6 pb-16 pt-8 sm:grid-cols-2 sm:px-8 lg:grid-cols-5 lg:px-12 lg:pb-20">
        {tools.map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link
              href={href}
              className={cn(
                styles.cardLift,
                "border-border bg-card/60 hover:border-ring/60 group flex h-full flex-col gap-3 rounded-md border p-5",
              )}
            >
              <span className="flex items-center justify-between">
                <Icon className="text-foreground/80 h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
                <ArrowUpRight
                  className="text-muted-foreground group-hover:text-signal-orange h-4 w-4 transition-colors"
                  aria-hidden="true"
                />
              </span>
              <span className="font-display-tight text-foreground text-xl">{title}</span>
              <span className="text-muted-foreground text-sm leading-6">{body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </HomeGridSection>
  );
}
