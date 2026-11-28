import Link from "next/link";
import { getBuilderLeaderboard } from "@/lib/builders";
import { relativeTime } from "@/lib/utils";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";

type CatalogCounts = { actors: number; builders: number; syncedAt: Date | null };

/**
 * Live public-catalog counts. Every number comes from the same data the
 * leaderboard shows; on any failure nothing renders rather than stale or
 * invented figures.
 */
async function loadCatalogCounts(): Promise<CatalogCounts | null> {
  try {
    const data = await getBuilderLeaderboard({ metric: "monthly-users", page: 1, pageSize: 1 });
    if (!data.catalogActorCount || !data.totalBuilders) return null;
    return {
      actors: data.catalogActorCount,
      builders: data.totalBuilders,
      syncedAt: data.latestDetailsSyncAt ?? data.latestSearchSyncAt,
    };
  } catch {
    return null;
  }
}

function CatalogStats({ counts }: { counts: CatalogCounts }) {
  const stats = [
    { value: counts.actors.toLocaleString("en-US"), label: "public Apify Actors tracked", href: "/research" },
    { value: counts.builders.toLocaleString("en-US"), label: "builders ranked", href: "/builders" },
  ];
  return (
    <dl className="grid sm:grid-cols-3">
      {stats.map(({ value, label, href }) => (
        <div key={label} className="flex flex-col-reverse px-6 py-5 sm:px-8">
          <dt className="text-muted-foreground mt-1 text-xs">
            <Link href={href} className="hover:text-foreground underline-offset-4 hover:underline">
              {label}
            </Link>
          </dt>
          <dd className="font-display-tight text-foreground text-3xl tabular-nums">{value}</dd>
        </div>
      ))}
      {counts.syncedAt ? (
        <div className="flex flex-col-reverse px-6 py-5 sm:px-8">
          <dt className="text-muted-foreground mt-1 text-xs">Catalog last synced</dt>
          <dd className="font-display-tight text-foreground text-3xl">
            {relativeTime(counts.syncedAt)}
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

/** Home page strip; renders no section at all when counts are unavailable. */
export async function HomeCatalogProof() {
  const counts = await loadCatalogCounts();
  if (!counts) return null;
  return (
    <HomeGridSection aria-label="Public catalog coverage">
      <HomeGridRow>
        <HomeGridCell className="col-span-12 p-0">
          <CatalogStats counts={counts} />
        </HomeGridCell>
      </HomeGridRow>
    </HomeGridSection>
  );
}

export async function CatalogProof({ className }: { className?: string }) {
  const counts = await loadCatalogCounts();
  if (!counts) return null;
  return (
    <div className={className}>
      <CatalogStats counts={counts} />
    </div>
  );
}
