import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FREE_TOOLS } from "@/components/marketing/free-tools-list";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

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
      <div className="px-6 pb-16 pt-8 sm:px-8 lg:px-12 lg:pb-20">
        <FreeToolCards />
      </div>
    </HomeGridSection>
  );
}

/** The five public tools as link cards; shared by the home page and /tools. */
export function FreeToolCards() {
  return (
    <ul className="grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5">
      {FREE_TOOLS.map(({ href, icon: Icon, title, body }) => (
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
  );
}
