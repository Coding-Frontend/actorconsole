import { EarningsBand } from "@/components/intelligence/earnings-summary";
import type { Metadata } from "next";
import { cache } from "react";
import { actorStructuredData, createPageMetadata, serializeJsonLd } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CatalogDetailHeader } from "@/components/marketing/catalog-detail-header";
import { HomeGridCell, HomeGridRow, HomeGridSection } from "@/components/marketing/home-grid";
import { ObservedMetricBarChart } from "@/components/marketing/observed-metric-bar-chart";
import { PublicActorDocumentation } from "@/components/marketing/public-actor-documentation";
import { PublicCompareButton } from "@/components/comparison/public-comparison-provider";
import { actorCompareItem } from "@/components/comparison/public-comparison-items";
import { getBuilderActorDetail } from "@/lib/builders";
import { getInitialActorDocumentation } from "@/lib/public-actor-documentation";
import {
  BUILDER_WINDOWS,
  type BuilderWindow,
  type BuilderActorDetail,
} from "@actorconsole/shared/builders";

const getActor = cache(getBuilderActorDetail);

type ActorRoute = {
  params: Promise<{ username: string; actorName: string }>;
  searchParams: Promise<{ window?: string | string[] }>;
};

function catalogWindow(input?: string | string[]): BuilderWindow {
  const value = Array.isArray(input) ? input[0] : input;
  const parsed = Number.parseInt(value ?? "30", 10);
  return BUILDER_WINDOWS.includes(parsed as BuilderWindow) ? (parsed as BuilderWindow) : 30;
}

const compactNumber = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const priceNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

function compact(value: number) {
  return compactNumber.format(value);
}

function initials(name: string) {
  return name
    .split(/[\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function formatDate(value: Date | null) {
  return value ? value.toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Unavailable";
}

function pricingLabel(model: string) {
  const normalized = model.replaceAll("_", " ").toLocaleLowerCase();
  return normalized === "pay per event"
    ? "Pay per event"
    : normalized.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
}

export async function generateMetadata({
  params,
  searchParams,
}: ActorRoute): Promise<Metadata> {
  const [{ username, actorName }, query] = await Promise.all([params, searchParams]);
  const actor = await getActor(username, actorName, catalogWindow(query.window));
  return actor
    ? createPageMetadata({
        title: `${actor.title} — Actor details`,
        description:
          actor.description || `Public Apify Actor details for ${username}/${actorName}.`,
        path: `/builders/${encodeURIComponent(username)}/actors/${encodeURIComponent(actorName)}`,
        image: "actors",
      })
    : { title: "Actor not found", robots: { index: false } };
}

export default async function BuilderActorPage({
  params,
  searchParams,
  initialData,
}: ActorRoute & {
  initialData?: BuilderActorDetail | null;
}) {
  const [{ username, actorName }, query] = await Promise.all([params, searchParams]);
  const window = catalogWindow(query.window);
  // Documentation is read in parallel with the Actor so server rendering adds no extra round trip.
  const [actor, initialDocumentation] = await Promise.all([
    initialData !== undefined ? initialData : getActor(username, actorName, window),
    getInitialActorDocumentation(username, actorName),
  ]);
  if (!actor) notFound();
  const observedTrendDays = actor.trend.filter((point) => point.observed).length;

  return (
    <div className="bg-mist">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(actorStructuredData(actor)) }}
      />
      <HomeGridSection>
        <HomeGridRow>
          <HomeGridCell className="col-span-12 px-6 py-8 sm:px-8 sm:py-10 lg:p-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="h-auto min-h-9 max-w-full whitespace-normal text-left"
                asChild
              >
                <Link href={`/builders/${encodeURIComponent(actor.username)}?window=${window}`}>
                  <ArrowLeft className="h-4 w-4" />
                  <span className="[overflow-wrap:anywhere]">
                    {actor.ownerName ?? `@${actor.username}`}
                  </span>
                </Link>
              </Button>
              <p className="min-w-0 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]">
                Catalog ID {actor.apifyActorId}
              </p>
            </div>

            <div className="mt-6 border border-border bg-card p-5 shadow-card sm:p-8 lg:p-10">
              <CatalogDetailHeader
                actions={
                  actor.isAvailable !== false ? (
                    <>
                      <PublicCompareButton
                        item={actorCompareItem(actor.username, actor, window)}
                        size="default"
                        className="max-sm:flex-1"
                      />
                      <Button className="max-sm:flex-1" asChild>
                        <a href={actor.apifyUrl} target="_blank" rel="noreferrer">
                          Open on Apify
                          <ExternalLink />
                        </a>
                      </Button>
                    </>
                  ) : null
                }
              >
                <Avatar className="h-24 w-24 shrink-0 rounded-2xl border border-border bg-muted sm:h-28 sm:w-28">
                  {actor.pictureUrl ? <AvatarImage src={actor.pictureUrl} alt="" /> : null}
                  <AvatarFallback className="rounded-2xl font-mono text-xl">
                    {initials(actor.title)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="type-kicker text-signal-orange">
                    {actor.isAvailable === false ? "Archived Apify Actor" : "Public Apify Actor"}
                  </p>
                  <h1 className="font-display-tight mt-3 max-w-5xl break-words text-4xl leading-[.98] sm:text-5xl lg:text-6xl">
                    {actor.title}
                  </h1>
                  <p className="mt-3 font-mono text-sm text-muted-foreground [overflow-wrap:anywhere]">
                    {actor.username}/{actor.name}
                  </p>
                  <p className="mt-5 max-w-4xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                    {actor.description ??
                      "This Actor does not currently expose a public Store description."}
                  </p>
                </div>
              </CatalogDetailHeader>

              {actor.isAvailable === false ? (
                <p role="status" className="mt-8 border-t border-border pt-5 text-sm">
                  This listing is no longer available in the public Store. The metrics and pricing
                  below are historical, last observed on {formatDate(actor.lastSeenAt)}.
                </p>
              ) : null}
              <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
                <HeroMetric
                  label={`Active users / ${window}d`}
                  value={compact(actor.activeUsers)}
                />
                <HeroMetric label="Total users" value={compact(actor.totalUsers)} />
                <HeroMetric label="Runs / 30d" value={compact(actor.runs30Days)} />
                <HeroMetric label="Total runs" value={compact(actor.totalRuns)} />
                <HeroMetric
                  label="Rating"
                  value={
                    actor.rating == null || actor.reviewCount === 0 ? "—" : actor.rating.toFixed(1)
                  }
                  detail={actor.reviewCount ? `${actor.reviewCount} reviews` : "No reviews"}
                />
                <HeroMetric label="Bookmarks" value={compact(actor.bookmarks)} />
              </div>
            </div>
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>

      <HomeGridSection className="bg-fog/35">
        <HomeGridRow>
          <HomeGridCell className="col-span-12 px-6 py-12 sm:px-8 sm:py-14 lg:p-12">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,.7fr)]">
              <div className="border border-border bg-card p-5 shadow-card sm:p-7">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <p className="type-kicker">Usage history</p>
                    <h2 className="font-display-tight mt-2 text-3xl">Observed catalog snapshots</h2>
                  </div>
                  <Badge variant="outline">
                    {observedTrendDays} observed {observedTrendDays === 1 ? "day" : "days"}
                  </Badge>
                </div>
                <TrendChart points={actor.trend} />
                <div className="mt-7 grid grid-cols-3 divide-x border border-border">
                  <WindowMetric label="Users / 7d" value={actor.users7Days} />
                  <WindowMetric label="Users / 30d" value={actor.users30Days} />
                  <WindowMetric label="Users / 90d" value={actor.users90Days} />
                </div>
              </div>

              <aside className="semantic-accent-panel border border-border p-5 text-foreground sm:p-7">
                <p className="type-kicker text-white/55">Catalog record</p>
                <dl className="mt-7 space-y-5">
                  <Readout label="First published" value={formatDate(actor.firstPublishedAt)} />
                  <Readout label="Actor created" value={formatDate(actor.createdAt)} />
                  <Readout label="Actor modified" value={formatDate(actor.modifiedAt)} />
                  <Readout label="First observed in Store" value={formatDate(actor.firstSeenAt)} />
                  <Readout label="Details updated" value={formatDate(actor.detailsSyncedAt)} />
                  <Readout label="Last seen in Store" value={formatDate(actor.lastSeenAt)} />
                </dl>
                <p className="mt-7 border-t border-white/15 pt-5 text-xs leading-5 text-white/55">
                  Metrics reflect the latest available Store data and may lag behind the live Store.
                </p>
              </aside>
            </div>
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>

      <HomeGridSection>
        <HomeGridRow>
          <HomeGridCell className="col-span-12 px-6 py-12 sm:px-8 sm:py-16 lg:p-12 lg:py-20">
            <div className="grid gap-6 lg:grid-cols-2">
              <InfoPanel title="Store classification" kicker="Discoverability">
                <TokenGroup label="Categories" values={actor.categories} />
                <TokenGroup label="Store labels" values={actor.metaLabels} />
              </InfoPanel>
              <InfoPanel title="Pricing configuration" kicker="Monetization">
                {actor.pricing.length ? (
                  <div className="space-y-3">
                    {actor.pricing.map((price, index) => (
                      <div
                        key={`${price.model}-${index}`}
                        className="border border-border bg-muted/25 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-semibold">{pricingLabel(price.model)}</p>
                          {actor.isAvailable !== false &&
                          pricingLabel(price.model) === "Pay per event" ? (
                            <Badge className="bg-signal-orange text-ink hover:bg-signal-orange">
                              Current model
                            </Badge>
                          ) : (
                            <Badge variant="outline">Last recorded model</Badge>
                          )}
                        </div>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {price.eventCount > 0
                            ? `${price.eventCount} charge event${price.eventCount === 1 ? "" : "s"} configured`
                            : price.pricePerUnitUsd != null
                              ? `$${price.pricePerUnitUsd.toFixed(4)} per ${price.unitName ?? "unit"}`
                              : "Apify does not expose a public unit price for this configuration."}
                        </p>
                        {price.events.length ? (
                          <div className="mt-4 divide-y border-t border-border">
                            {price.events.map((event) => (
                              <div
                                key={event.name}
                                className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold">{event.title}</p>
                                    {event.isPrimary ? (
                                      <Badge variant="outline">Primary</Badge>
                                    ) : null}
                                    {event.isOneTime ? (
                                      <Badge variant="outline">One-time</Badge>
                                    ) : null}
                                  </div>
                                  <p className="mt-1 break-all font-mono text-[10px] text-muted-foreground">
                                    {event.name}
                                  </p>
                                  {event.description ? (
                                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                                      {event.description}
                                    </p>
                                  ) : null}
                                </div>
                                <p className="font-mono text-sm font-semibold tabular-nums">
                                  {event.priceUsd == null
                                    ? "Price unavailable"
                                    : `$${priceNumber.format(event.priceUsd)}`}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    Pricing metadata has not been exposed or enriched for this Actor yet.
                  </p>
                )}
              </InfoPanel>
            </div>

            <div className="mt-12">
              {actor.isAvailable === false ? (
                <p className="text-sm text-muted-foreground">
                  Live documentation is unavailable for this archived listing.
                </p>
              ) : (
                <PublicActorDocumentation
                  username={actor.username}
                  actorName={actor.name}
                  firstPublishedAt={actor.firstPublishedAt?.toISOString() ?? null}
                  createdAt={actor.createdAt?.toISOString() ?? null}
                  modifiedAt={actor.modifiedAt?.toISOString() ?? null}
                  firstSeenAt={actor.firstSeenAt?.toISOString() ?? null}
                  detailsSyncedAt={actor.detailsSyncedAt?.toISOString() ?? null}
                  lastSeenAt={actor.lastSeenAt?.toISOString() ?? null}
                  apifyUrl={actor.apifyUrl}
                  initialDocumentation={initialDocumentation}
                />
              )}
            </div>

            {actor.relatedActors.length ? (
              <div className="mt-12">
                <p className="type-kicker">More from this builder</p>
                <h2 className="font-display-tight mt-2 text-3xl">Related Actors</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {actor.relatedActors.map((related) => (
                    <Link
                      key={related.id}
                      href={`${related.internalUrl}?window=${window}`}
                      className="group border border-border bg-card p-5 transition-colors hover:bg-accent/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 rounded-lg border border-border">
                          {related.pictureUrl ? (
                            <AvatarImage src={related.pictureUrl} alt="" />
                          ) : null}
                          <AvatarFallback className="rounded-lg text-xs">
                            {initials(related.title)}
                          </AvatarFallback>
                        </Avatar>
                        <p className="line-clamp-2 font-semibold leading-5 group-hover:text-signal-blue">
                          {related.title}
                        </p>
                      </div>
                      <p className="mt-4 text-xs text-muted-foreground">
                        {compact(related.activeUsers)} active users · {compact(related.runs30Days)}{" "}
                        runs / 30d
                      </p>
                      <div className="mt-4">
                        <p className="mb-2 text-xs text-muted-foreground">
                          Est. monthly creator revenue
                        </p>
                        <EarningsBand value={related.earnings} compact />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </HomeGridCell>
        </HomeGridRow>
      </HomeGridSection>
    </div>
  );
}

function HeroMetric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="bg-card p-4 sm:p-5">
      <p className="type-kicker leading-4">{label}</p>
      <p className="font-display-tight mt-3 text-3xl tabular-nums">{value}</p>
      {detail ? <p className="mt-1 text-[10px] text-muted-foreground">{detail}</p> : null}
    </div>
  );
}

function WindowMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-4 text-center">
      <p className="font-display-tight text-2xl tabular-nums">{compact(value)}</p>
      <p className="mt-1 text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}

function TrendChart({
  points,
}: {
  points: Array<{
    date: string;
    observed: boolean;
    users: number | null;
    runs: number | null;
  }>;
}) {
  return (
    <div className="mt-7 grid gap-6 lg:grid-cols-2">
      <div className="border border-border bg-muted/15 p-4 sm:p-5">
        <ObservedMetricBarChart
          points={points.map((point) => ({
            date: point.date,
            value: point.users,
            observed: point.observed,
          }))}
          label="Active users / 30d"
          tone="blue"
          emptyMessage="No active-user snapshot has been captured for this Actor yet."
        />
      </div>
      <div className="border border-border bg-muted/15 p-4 sm:p-5">
        <ObservedMetricBarChart
          points={points.map((point) => ({
            date: point.date,
            value: point.runs,
            observed: point.observed,
          }))}
          label="Runs / 30d"
          tone="orange"
          emptyMessage="No run snapshot has been captured for this Actor yet."
        />
      </div>
    </div>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
      <dt className="text-xs leading-5 text-white/55">{label}</dt>
      <dd className="text-right font-mono text-xs font-semibold tabular-nums text-white">
        {value}
      </dd>
    </div>
  );
}

function InfoPanel({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: React.ReactNode;
}) {
  return (
    <article className="border border-border bg-card p-5 shadow-card sm:p-7">
      <p className="type-kicker text-signal-blue">{kicker}</p>
      <h2 className="font-display-tight mt-2 text-3xl">{title}</h2>
      <div className="mt-6 space-y-6">{children}</div>
    </article>
  );
}

function TokenGroup({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <p className="type-kicker">{label}</p>
      {values.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {values.map((value) => (
            <Badge key={value} variant="outline">
              {value}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No public values available.</p>
      )}
    </div>
  );
}
