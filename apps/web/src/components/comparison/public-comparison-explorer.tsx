"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { BuilderWindow } from "@actorconsole/shared/builders";
import { ComparisonPanel } from "./comparison-panel";
import { ComparisonAvatar } from "./comparison-ui";
import { ComparisonWorkspace } from "./comparison-workspace";
import { COMPARISON_PRESETS } from "./comparison-presets";
import { COMPARISON_EARNINGS_DOC } from "./comparison-paths";
import {
  actorComparisonRows,
  builderComparisonRows,
  publicComparisonHref,
  type BuilderComparisonHistory,
  type PublicCompareItem,
  type PublicCompareKind,
} from "./public-comparison-items";

interface Props {
  items: PublicCompareItem[];
  kind: PublicCompareKind;
  window: BuilderWindow;
  history?: Promise<BuilderComparisonHistory>;
  details?: Promise<PublicCompareItem[]>;
  mode: "drawer" | "page";
  onAdd?: (item: PublicCompareItem) => void;
  onRemove?: (id: string) => void;
  onReplace?: (kind: PublicCompareKind, items: PublicCompareItem[]) => void;
}

function comparisonApiHref(kind: PublicCompareKind, ids: string[], window: BuilderWindow) {
  const params = new URLSearchParams({ kind, window: String(window) });
  ids.forEach((id) => params.append("item", id));
  return `/api/public/comparison?${params.toString()}`;
}

export function PublicComparisonExplorer({
  items,
  kind,
  window,
  history,
  details,
  mode,
  onAdd,
  onRemove,
  onReplace,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [replacementId, setReplacementId] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PublicCompareItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [drawerItems, setDrawerItems] = useState(items);
  const [pageDetails, setPageDetails] = useState<{
    source: Promise<PublicCompareItem[]>;
    items: PublicCompareItem[];
  }>();
  const loadedKey = useRef("");
  const idsKey = items.map((item) => item.id).join("\n");
  const ids = useMemo(() => (idsKey ? idsKey.split("\n") : []), [idsKey]);
  const selected = useMemo(() => new Set(ids), [ids]);
  const rows = kind === "actor" ? actorComparisonRows : builderComparisonRows;
  const detailsPending = Boolean(details && pageDetails?.source !== details);
  const displayItems = mode === "drawer"
    ? drawerItems
    : pageDetails && pageDetails.source === details ? pageDetails.items : items;

  useEffect(() => {
    if (mode === "drawer") setDrawerItems(items);
  }, [items, mode]);

  useEffect(() => {
    if (!details) return;
    let active = true;
    void details.then((resolved) => {
      if (!active) return;
      const byId = new Map(resolved.map((item) => [item.id, item]));
      const enriched = items.map((item) => {
        const detail = byId.get(item.id);
        if (!detail) return item;
        if (kind === "actor") return detail;
        const { rank, earningsRank } = detail.metrics;
        return { ...item, metrics: { ...item.metrics, rank, earningsRank } };
      });
      setPageDetails({ source: details, items: enriched });
    }, () => {
      if (active) setPageDetails({ source: details, items });
    });
    return () => { active = false; };
  }, [details, items, kind]);

  useEffect(() => {
    const key = `${kind}:${window}:${idsKey}`;
    if (mode !== "drawer" || !ids.length || loadedKey.current === key) return;
    const controller = new AbortController();
    setRefreshing(true);
    setDetailError("");
    fetch(comparisonApiHref(kind, ids, window), { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Could not load comparison details");
        return body as { items: PublicCompareItem[]; missing: number };
      })
      .then((body) => {
        loadedKey.current = key;
        setDrawerItems(body.items);
        onReplace?.(kind, body.items);
        if (body.missing)
          toast.info(
            `${body.missing} selected item${body.missing === 1 ? " is" : "s are"} no longer in the public catalog.`,
          );
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setDetailError(
            error instanceof Error ? error.message : "Could not load comparison details",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setRefreshing(false);
      });
    return () => controller.abort();
    // The ID signature prevents refetching when detail values are refreshed in context.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, idsKey, window, mode]);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2 || (items.length >= 5 && !replacementId)) {
      setSuggestions([]);
      setSearchError("");
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    setSearching(true);
    setSuggestions([]);
    setSearchError("");
    const timer = globalThis.setTimeout(() => {
      const params = new URLSearchParams({ kind, q: term, window: String(window) });
      if (kind === "builder") params.set("view", "picker");
      fetch(`/api/public/comparison/search?${params.toString()}`, { signal: controller.signal })
        .then(async (response) => {
          const body = await response.json();
          if (!response.ok) throw new Error(body.error ?? "Could not search the catalog");
          setSuggestions(
            (body.items as PublicCompareItem[]).filter((item) => !selected.has(item.id)),
          );
        })
        .catch((error) => {
          if (!controller.signal.aborted)
            setSearchError(error instanceof Error ? error.message : "Could not search the catalog");
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearching(false);
        });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, kind, window, items.length, selected, replacementId]);

  function add(item: PublicCompareItem) {
    if (items.length >= 5 && !replacementId) return;
    if (mode === "page")
      router.push(
        publicComparisonHref(
          kind,
          replacementId
            ? ids.map((id) => (id === replacementId ? item.id : id))
            : [...ids, item.id],
          window,
        ),
        { scroll: false },
      );
    else onAdd?.(item);
    setQuery("");
    setSuggestions([]);
    setReplacementId(null);
  }

  function remove(id: string) {
    if (mode === "page")
      router.push(
        publicComparisonHref(
          kind,
          ids.filter((selectedId) => selectedId !== id),
          window,
        ),
        { scroll: false },
      );
    else onRemove?.(id);
  }

  async function changeWindow(next: BuilderWindow) {
    if (next === window || refreshing) return;
    if (mode === "page") {
      router.push(publicComparisonHref(kind, ids, next), { scroll: false });
      return;
    }
    setRefreshing(true);
    setDetailError("");
    try {
      const response = await fetch(comparisonApiHref(kind, ids, next), { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not change the reporting period");
      loadedKey.current = `${kind}:${next}:${idsKey}`;
      setDrawerItems(body.items);
      onReplace?.(kind, body.items);
    } catch (error) {
      setDetailError(
        error instanceof Error ? error.message : "Could not change the reporting period",
      );
    } finally {
      setRefreshing(false);
    }
  }

  const searchControl = (
    <section
      className={
        mode === "page"
          ? "relative z-20 w-full lg:max-w-md"
          : "border border-border bg-card px-4 py-4 sm:px-5"
      }
      aria-label={`Add ${kind === "actor" ? "an Actor" : "a builder"}`}
    >
      {mode === "drawer" ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">
              Add {kind === "actor" ? "an Actor" : "a builder"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Search the public catalog without leaving this comparison.
            </p>
          </div>
          <span className="text-xs text-muted-foreground">{items.length} of 5 selected</span>
        </div>
      ) : null}
      <div className={mode === "page" ? "relative" : "relative mt-3 block"}>
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={items.length >= 5 && !replacementId}
          aria-label={`Search ${kind === "actor" ? "Actors" : "builders"} to compare`}
          placeholder={kind === "actor" ? "Search Actor name or builder" : "Search builder name"}
          className="pl-9"
        />
      </div>
      {items.length >= 5 && !replacementId ? (
        <p className="mt-2 text-xs text-muted-foreground">Remove one item to add another.</p>
      ) : null}
      {query.trim().length === 1 ? (
        <p className="mt-2 text-xs text-muted-foreground">Type one more character to search.</p>
      ) : null}
      {searching ? (
        <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground" role="status">
          <Spinner decorative size="sm" /> Searching…
        </p>
      ) : null}
      {searchError ? (
        <Alert tone="danger" className="mt-2">
          {searchError}
        </Alert>
      ) : null}
      {!searching && query.trim().length >= 2 && !searchError && suggestions.length === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          No more matching {kind === "actor" ? "Actors" : "builders"} found.
        </p>
      ) : null}
      {suggestions.length ? (
        <ul
          className={
            mode === "page" && !displayItems.length
              ? "absolute left-0 right-0 top-full z-30 mt-1 max-h-72 divide-y overflow-auto border border-border bg-card px-3 shadow-xl"
              : "mt-3 max-h-72 divide-y overflow-auto border-t border-border"
          }
        >
          {suggestions.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <ComparisonAvatar item={item} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0"
                onClick={() => add(item)}
                aria-label={`Add ${item.title} to comparison`}
              >
                <Plus className="h-4 w-4" /> Add
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );

  return (
    <div className="space-y-5">
      {mode === "drawer" || !displayItems.length ? (
        <div
          className={
            mode === "page"
              ? "flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between"
              : "space-y-5"
          }
        >
          <div
            className={
              mode === "page"
                ? "flex shrink-0 items-center justify-between gap-4"
                : "flex flex-col gap-4 border border-border bg-card px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-5"
            }
          >
            <div>
              <p className="text-sm font-semibold">
                {mode === "page" ? "Period" : "Reporting period"}
              </p>
              {mode === "drawer" ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {kind === "actor"
                    ? "The active-user comparison uses this period. Rows marked 7d, 30d, or 90d keep their stated period."
                    : "Active users and new Actors use this period. Runs / 30d always shows 30 days."}
                </p>
              ) : null}
            </div>
            <div className="flex items-center gap-1" role="group" aria-label="Reporting period">
              {([7, 30, 90] as const).map((days) => (
                <Button
                  key={days}
                  size="sm"
                  variant={days === window ? "default" : "outline"}
                  disabled={refreshing}
                  onClick={() => void changeWindow(days)}
                  aria-pressed={days === window}
                >
                  {days}d
                </Button>
              ))}
            </div>
          </div>

          {mode === "drawer" || !displayItems.length ? searchControl : null}
        </div>
      ) : null}

      {detailError ? <Alert tone="danger">{detailError}</Alert> : null}
      {refreshing ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
          <Spinner decorative size="sm" /> Updating comparison details…
        </p>
      ) : null}
      {displayItems.length && mode === "page" ? (
        <ComparisonWorkspace
          items={displayItems}
          rows={rows}
          kind={kind}
          window={window}
          history={history}
          detailsPending={detailsPending}
          searchControl={searchControl}
          onRemove={remove}
          onWindowChange={(days) => void changeWindow(days)}
          onSelectorChange={(id) => {
            setReplacementId(id);
            setQuery("");
            setSuggestions([]);
          }}
        />
      ) : displayItems.length ? (
        <ComparisonPanel
          items={displayItems}
          rows={rows}
          onRemove={remove}
          ariaLabel={`${kind === "actor" ? "Actor" : "Builder"} comparison`}
          presentation={mode === "page" ? "columns" : "matrix"}
        />
      ) : (
        <div className="border border-border bg-card px-6 py-10 text-center">
          <p className="font-semibold">
            Choose your first {kind === "actor" ? "Actor" : "builder"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Search above, then add up to four more for a side-by-side view.
          </p>
          {mode === "page" ? (
            <div className="mt-6">
              <p className="text-xs text-muted-foreground">Or start from a popular comparison</p>
              <ul className="mt-3 flex list-none flex-wrap justify-center gap-2 p-0">
                {COMPARISON_PRESETS[kind].map((preset) => (
                  <li key={preset.label}>
                    <Link
                      href={publicComparisonHref(kind, preset.ids, window)}
                      className="inline-flex items-center rounded-sm border border-border px-3 py-2 text-sm font-medium transition-colors hover:border-ring/60 hover:bg-accent"
                    >
                      {preset.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
      {displayItems.length ? (
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs leading-5 text-muted-foreground">
          <span>
            Earnings are 30-day creator revenue estimates before costs.
            {kind === "builder" &&
              " Per-Actor figures use the central estimate for covered Actors."}
          </span>
          <Link
            href={`${COMPARISON_EARNINGS_DOC}#${kind}-estimates`}
            className="text-foreground underline underline-offset-4"
          >
            How estimates work
          </Link>
          <Link
            href={`${COMPARISON_EARNINGS_DOC}#running-costs`}
            className="text-foreground underline underline-offset-4"
          >
            How costs work
          </Link>
        </p>
      ) : null}
    </div>
  );
}
