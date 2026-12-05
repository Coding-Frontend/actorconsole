import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Play } from "lucide-react";
import { PLAN_ACTOR_LIMITS } from "@actorconsole/shared";
import { Button } from "@/components/ui/button";
import { HomeGridSection } from "@/components/marketing/home-grid";
import { CHROME_EXTENSION_SETUP_PATH } from "@/lib/chrome-extension";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

const assurances = [
  `Free for up to ${PLAN_ACTOR_LIMITS.FREE} Actors`,
  "Every workflow on every plan",
  "AI changes wait for your review",
] as const;

export function HomeHero() {
  return (
    <HomeGridSection className={styles.hero} aria-labelledby="home-hero-title">
      <div aria-hidden="true" className={styles.heroGlow} />
      <div className="relative px-6 pb-16 pt-16 text-center sm:px-8 sm:pt-20 lg:px-12 lg:pb-20 lg:pt-24">
        <Link
          href={CHROME_EXTENSION_SETUP_PATH}
          className={cn(
            styles.rise,
            "border-border bg-card/70 text-muted-foreground hover:text-foreground hover:border-ring/60 inline-flex max-w-full items-center gap-2.5 rounded-full border py-1 pl-1 pr-3.5 text-sm transition-colors",
          )}
        >
          <span className="bg-signal-orange/15 text-signal-orange data-stamp rounded-full px-2 py-0.5 uppercase">
            New
          </span>
          <span className="truncate">ActorConsole for Chrome</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Link>

        <h1
          id="home-hero-title"
          className="font-display text-foreground mx-auto mt-7 max-w-[16ch] text-[52px] sm:text-[76px] lg:text-[96px]"
        >
          Every Actor. <span className="text-signal-orange block">One clear view.</span>
        </h1>

        <p
          className={cn(
            styles.rise,
            "text-muted-foreground mx-auto mt-7 max-w-2xl text-lg leading-8 sm:text-xl sm:leading-9",
          )}
          style={{ animationDelay: "0.1s" }}
        >
          Research Store demand, sharpen listings, publish on a schedule, and see what each Actor
          costs and earns. In one workspace, or straight from your AI coding agent.
        </p>

        <div
          className={cn(styles.rise, "mt-9 flex flex-wrap justify-center gap-3")}
          style={{ animationDelay: "0.2s" }}
        >
          <Button size="lg" asChild>
            <Link href="/signup">
              Start for free
              <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="#product-demo">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Watch the 70-second tour
            </Link>
          </Button>
        </div>

        <ul
          className={cn(
            styles.rise,
            "text-muted-foreground mt-6 flex list-none flex-wrap justify-center gap-x-6 gap-y-2 p-0 text-sm",
          )}
          style={{ animationDelay: "0.3s" }}
        >
          {assurances.map((item) => (
            <li key={item} className="inline-flex items-center gap-2">
              <Check className="text-signal-orange h-4 w-4" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <figure className="mx-auto mt-14 max-w-5xl text-left lg:mt-16">
          <div
            className={cn(
              styles.shot,
              "border-border bg-card overflow-hidden rounded-md border",
            )}
          >
            <div className="border-border flex items-center gap-2 border-b px-4 py-2.5">
              <span className="bg-border h-2.5 w-2.5 rounded-full" aria-hidden="true" />
              <span className="bg-border h-2.5 w-2.5 rounded-full" aria-hidden="true" />
              <span className="bg-border h-2.5 w-2.5 rounded-full" aria-hidden="true" />
              <span className="data-stamp text-muted-foreground ml-3 truncate uppercase">
                actorconsole.com/research
              </span>
              <span className="data-stamp text-muted-foreground ml-auto hidden items-center gap-1.5 uppercase sm:inline-flex">
                <span
                  className={cn(styles.live, "h-1.5 w-1.5 rounded-full bg-emerald-500")}
                  aria-hidden="true"
                />
                Live Store data
              </span>
            </div>
            <Image
              src="/images/product/actor-research.webp"
              alt="Actor research: public Apify Actors ranked by active users, with runs, new users and estimated creator revenue for each"
              width={1430}
              height={780}
              priority
              sizes="(max-width: 1100px) 100vw, 1024px"
              className="h-auto w-full"
            />
          </div>
          <figcaption className="text-muted-foreground mt-3 text-center text-xs">
            Actor research, one of the free public tools.{" "}
            <Link href="/research" className="hover:text-foreground underline underline-offset-4">
              Try it now
            </Link>
          </figcaption>
        </figure>
      </div>
    </HomeGridSection>
  );
}
