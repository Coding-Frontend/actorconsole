import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/marketing/page-hero";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { FreeToolCards } from "@/components/marketing/home/free-tools";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Free Tools for Apify Actor Builders",
  description:
    "Free public tools for Apify builders: Actor discovery and trends, a builder leaderboard, Actor comparison, a pricing calculator and a listing SEO audit.",
  path: "/tools",
  image: "calculator",
});

export default function FreeToolsPage() {
  return (
    <main className="marketing-page flex-1">
      <PageHero
        tone="ink"
        kicker="Free tools"
        title={<>Free tools for every Apify builder.</>}
        description="Explore the Store, size up competitors, price a new Actor and check a listing. No account and no Apify connection needed."
      />

      <HomeGridSection aria-label="Free tools">
        <div className="px-6 py-12 sm:px-8 lg:p-12">
          <FreeToolCards />
        </div>
      </HomeGridSection>

      <HomeGridSection aria-labelledby="tools-next-title">
        <HomeGridRow>
          <HomeGridCell className="col-span-8 px-6 py-12 sm:px-8 lg:p-12">
            <h2
              id="tools-next-title"
              className="font-display-tight text-foreground text-[32px] sm:text-[40px]"
            >
              Ready to manage your own Actors?
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl text-base leading-7">
              Connect your Apify account to watch keywords, review listing proposals, schedule
              publishing and see what each Actor costs and earns.
            </p>
          </HomeGridCell>
          <HomeGridCell className="col-span-4 flex flex-col justify-center gap-3 px-6 py-12 sm:px-8 lg:p-12">
            <Button size="lg" asChild>
              <Link href="/signup">
                Start for free <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/features">See all features</Link>
            </Button>
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>
    </main>
  );
}
