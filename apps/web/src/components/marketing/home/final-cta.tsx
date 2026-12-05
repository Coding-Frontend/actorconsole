import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { NewsletterSubscribe } from "@/components/marketing/newsletter-subscribe";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

/** Closing call to action, paired with the builder's digest sign-up. */
export function FinalCta() {
  return (
    <HomeGridSection className={styles.ctaFrame} aria-labelledby="home-cta-title">
      <span aria-hidden="true" className={styles.ctaRunner} />
      <HomeGridRow>
        <HomeGridCell className={cn(styles.reveal, "col-span-7 px-6 py-16 sm:px-8 lg:p-12 lg:py-20")}>
          <p className="home-grid-kicker">Make the next release legible</p>
          <h2
            id="home-cta-title"
            className="font-display-tight text-foreground mt-5 max-w-2xl text-[42px] sm:text-[60px]"
          >
            Stop shipping blind.{" "}
            <span className="text-signal-orange">Start shipping with data.</span>
          </h2>
          <p className="text-muted-foreground mt-5 max-w-xl text-[17px] leading-8">
            Store content, schedules, publishing and costs, in one workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start for free <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/pricing">View pricing</Link>
            </Button>
          </div>
        </HomeGridCell>
        <HomeGridCell className="bg-card/45 col-span-5 flex flex-col justify-center px-6 py-14 sm:px-8 lg:p-12">
          <p className="home-grid-kicker">The builder&apos;s digest</p>
          <h3 className="font-display-tight text-foreground mt-5 text-[28px] sm:text-[34px]">
            Free, every two weeks.
          </h3>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Store teardowns, keyword insights and what shipped. No spam. Unsubscribe anytime.
          </p>
          <div className="mt-7 w-full">
            <NewsletterSubscribe />
          </div>
          <p className="text-muted-foreground mt-4 text-xs">
            By subscribing you agree to our{" "}
            <Link href="/legal/privacy" className="underline underline-offset-2">
              privacy policy
            </Link>
            .
          </p>
        </HomeGridCell>
      </HomeGridRow>
    </HomeGridSection>
  );
}
