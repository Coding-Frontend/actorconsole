import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { PublicComparisonPageSelection } from "./public-comparison-provider";
import { PublicComparisonExplorer } from "./public-comparison-explorer";
import type { PublicCompareKind } from "./public-comparison-items";
import {
  loadPublicBuilderHistory,
  loadPublicComparisonDetails,
  loadPublicComparisonOverview,
} from "@/lib/public-comparison";
import type { BuilderWindow } from "@actorconsole/shared/builders";
import { HomeGridSection } from "@/components/marketing/home-grid";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  kind: PublicCompareKind;
  ids: string[];
  window: BuilderWindow;
};

export function PublicComparisonPage(props: Props) {
  const { kind } = props;
  const fallback = (
    <div role="status" aria-label="Loading comparison" className="space-y-5">
      <h1 className="font-display-tight text-2xl font-semibold tracking-tight sm:text-3xl">
        Compare {kind === "actor" ? "Actors" : "builders"}
      </h1>
      <Skeleton className="h-16 w-full rounded-lg" />
      <Skeleton className="h-40 w-full rounded-lg" />
    </div>
  );
  return (
    <main className="bg-background">
      <HomeGridSection frameClassName="min-w-0 px-5 pb-16 pt-6 sm:px-8 sm:pt-8 lg:px-12 lg:pt-10">
        <Suspense fallback={fallback}>
          <ComparisonContent {...props} />
        </Suspense>
      </HomeGridSection>
    </main>
  );
}

async function ComparisonContent({ kind, ids, window }: Props) {
  const { items, missing } = await loadPublicComparisonOverview(kind, ids, window);
  const foundIds = items.map(({ id }) => id);
  const history =
    kind === "builder" && foundIds.length ? loadPublicBuilderHistory(foundIds, window) : undefined;
  const details = foundIds.length ? loadPublicComparisonDetails(kind, foundIds, window) : undefined;
  const noun = kind === "actor" ? "Actors" : "builders";
  const title =
    items.length === 2
      ? `${items[0].title} vs ${items[1].title}`
      : items.length === 1
        ? `${items[0].title} compared to other ${noun}`
        : `Compare ${noun}`;
  const exploreHref =
    kind === "actor" && items[0]
      ? `/builders/${encodeURIComponent(items[0].username)}?window=${window}`
      : "/builders";

  return (
    <>
      <PublicComparisonPageSelection kind={kind} items={items} />
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href={exploreHref} className="hover:text-foreground hover:underline">
          {kind === "actor" ? "Builder Actors" : "Leaderboard"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="text-foreground">Compare</span>
      </nav>
      <header className="mb-6 mt-5 max-w-4xl sm:mb-8 sm:mt-6">
        <h1 className="font-display-tight text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:mt-3 sm:text-base">
          {kind === "actor"
            ? "Compare public Actor listings, pricing, usage, and trust signals from the latest available Store data."
            : "Compare public builder portfolios, audience, activity, and standing from the latest available Store data."}
        </p>
      </header>
      {missing > 0 ? (
        <Alert tone="warning" className="mb-6">
          {missing} selected {kind === "actor" ? "Actor" : "builder"}
          {missing === 1 ? "" : "s"} could not be found in the public catalog.
        </Alert>
      ) : null}
      <div>
        <PublicComparisonExplorer
          key={kind}
          items={items}
          kind={kind}
          window={window}
          history={history}
          details={details}
          mode="page"
        />
      </div>
    </>
  );
}
