import "server-only";
import { getLogger } from "@actorconsole/shared";

import {
  getActorComparisonOverview,
  getBuilderActorForComparison,
  getBuilderComparisonOverview,
  getBuildersForComparison,
  getBuilderComparisonHistory,
  searchActorsForComparison,
  searchBuilderIdentities,
  searchBuildersForComparison,
} from "@/lib/builders";
import { BUILDER_WINDOWS, type BuilderWindow } from "@actorconsole/shared/builders";
import {
  actorCompareItem,
  builderCompareItem,
  builderComparisonIdentity,
  type BuilderComparisonHistory,
  type PublicCompareItem,
  type PublicCompareKind,
} from "@/components/comparison/public-comparison-items";

export function parseComparisonWindow(value: string | null | undefined): BuilderWindow {
  const parsed = Number.parseInt(value ?? "30", 10);
  return BUILDER_WINDOWS.includes(parsed as BuilderWindow) ? (parsed as BuilderWindow) : 30;
}

export function parseComparisonIds(value: string | string[] | null | undefined) {
  const values = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(values.filter((item) => item.length > 0 && item.length <= 200))].slice(0, 5);
}

function builderUsernames(ids: string[]) {
  return ids.filter((id) => /^[\w.-]{1,100}$/.test(id));
}

function actorSelections(ids: string[]) {
  return ids.flatMap((id) => {
    const match = /^([\w.-]{1,100})\/([\w.-]{1,100})$/.exec(id);
    return match ? [{ username: match[1], actorName: match[2] }] : [];
  });
}

export async function loadPublicComparisonOverview(
  kind: PublicCompareKind,
  ids: string[],
  window: BuilderWindow,
): Promise<{ items: PublicCompareItem[]; missing: number }> {
  const requested = parseComparisonIds(ids);
  let items: PublicCompareItem[];
  if (kind === "builder") {
    const usernames = builderUsernames(requested);
    const builders = usernames.length ? await getBuilderComparisonOverview(usernames, window) : [];
    items = builders.map((builder) => builderCompareItem(builder, window));
  } else {
    const selections = actorSelections(requested);
    const actors = selections.length ? await getActorComparisonOverview(selections, window) : [];
    items = actors.map(({ username, actor }) => actorCompareItem(username, actor, window));
  }
  return { items, missing: requested.length - items.length };
}

export async function loadPublicBuilderHistory(
  ids: string[],
  window: BuilderWindow,
): Promise<BuilderComparisonHistory> {
  const usernames = builderUsernames(parseComparisonIds(ids)).sort();
  if (!usernames.length) return new Map();
  try {
    const history = await getBuilderComparisonHistory(usernames, window);
    return new Map(
      [...history].map(([username, points]) => [
        username,
        points.map((point) => ({
          date: point.date,
          users: point.observed ? point.users : null,
          runs: point.observed ? point.runs : null,
          usersCoverage: point.usersCoverage,
          runsCoverage: point.runsCoverage,
        })),
      ]),
    );
  } catch (error) {
    getLogger("web:comparison").error({ error }, "Could not load comparison history");
    return new Map();
  }
}

export async function loadPublicComparison(
  kind: PublicCompareKind,
  ids: string[],
  window: BuilderWindow,
  { includeHistory = true }: { includeHistory?: boolean } = {},
): Promise<{ items: PublicCompareItem[]; missing: number }> {
  const requested = parseComparisonIds(ids);
  if (!requested.length) return { items: [], missing: 0 };
  const historyPromise =
    kind === "builder" && includeHistory ? loadPublicBuilderHistory(requested, window) : null;
  const resolved =
    kind === "builder"
      ? (await getBuildersForComparison(builderUsernames(requested), window)).map((builder) =>
          builderCompareItem(builder, window),
        )
      : await Promise.all(
          actorSelections(requested).map(async ({ username, actorName }) => {
            const actor = await getBuilderActorForComparison(username, actorName, window);
            return actor && actor.isAvailable !== false
              ? actorCompareItem(username, actor, window)
              : null;
          }),
        );
  const items = resolved.filter((item): item is PublicCompareItem => item !== null);
  const history = await historyPromise;
  if (history)
    for (const item of items) {
      item.history = history.get(item.username);
    }
  return { items, missing: requested.length - items.length };
}

export async function loadPublicComparisonDetails(
  kind: PublicCompareKind,
  ids: string[],
  window: BuilderWindow,
): Promise<PublicCompareItem[]> {
  try {
    const { items } = await loadPublicComparison(kind, ids, window, { includeHistory: false });
    return items;
  } catch (error) {
    getLogger("web:comparison").error({ error }, "Could not load additional comparison details");
    return [];
  }
}

export async function searchPublicComparison(
  kind: PublicCompareKind,
  query: string,
  window: BuilderWindow,
  { picker = false }: { picker?: boolean } = {},
) {
  if (kind === "builder") {
    if (picker) {
      const builders = await searchBuilderIdentities(query);
      return builders.map((builder): PublicCompareItem => ({
        ...builderComparisonIdentity(builder, window),
        metrics: {},
      }));
    }
    const builders = await searchBuildersForComparison(query, window);
    return builders.map((builder) => builderCompareItem(builder, window));
  }
  const actors = await searchActorsForComparison(query, window);
  return actors.map(({ username, actor }) => actorCompareItem(username, actor, window));
}
