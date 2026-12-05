import { Check, X } from "lucide-react";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const today = [
  "Searching the Store by hand to guess what's in demand",
  "Rewriting titles and READMEs without a second opinion",
  "Pricing by gut feel, then checking competitors one by one",
  "Publishing Actors one at a time",
  "A spreadsheet to work out which Actors make money",
] as const;

const withActorConsole = [
  "Demand and competition signals, with a keyword watchlist",
  "AI listing proposals you review before anything changes",
  "A transparent median price from live competitors",
  "Daily publishing queues that respect Apify limits",
  "Cost, revenue and profit per Actor, side by side",
] as const;

export function BeforeAfter() {
  return (
    <HomeGridSection aria-labelledby="home-before-after-title">
      <HomeGridRow>
        <HomeGridCell
          className={cn(styles.reveal, "col-span-12 px-6 pt-16 text-center sm:px-8 lg:px-12 lg:pt-20")}
        >
          <p className="home-grid-kicker">Less tab switching</p>
          <h2
            id="home-before-after-title"
            className="font-display-tight text-foreground mx-auto mt-5 max-w-[20ch] text-[38px] sm:text-[54px]"
          >
            Your Actor business is spread across too many tabs.
          </h2>
        </HomeGridCell>
      </HomeGridRow>
      <div className="grid gap-4 px-6 pb-16 pt-10 sm:px-8 md:grid-cols-2 lg:px-12 lg:pb-20">
        <div className="border-border bg-muted/30 rounded-md border p-7 sm:p-8">
          <p className="data-stamp text-muted-foreground uppercase tracking-[0.12em]">Today</p>
          <ul className="mt-6 flex list-none flex-col gap-4 p-0">
            {today.map((item) => (
              <li key={item} className="text-muted-foreground flex gap-3 text-[15px] leading-6">
                <X className="mt-0.5 h-5 w-5 shrink-0 opacity-60" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-signal-orange/40 bg-signal-orange/[0.05] rounded-md border p-7 sm:p-8">
          <p className="data-stamp text-signal-orange uppercase tracking-[0.12em]">
            With ActorConsole
          </p>
          <ul className="mt-6 flex list-none flex-col gap-4 p-0">
            {withActorConsole.map((item) => (
              <li key={item} className="text-foreground flex gap-3 text-[15px] leading-6">
                <Check className="text-signal-orange mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </HomeGridSection>
  );
}
