import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicCompareItem } from "@/components/comparison/public-comparison-items";

const mocks = vi.hoisted(() => ({
  history: vi.fn(),
  builders: vi.fn(),
  actor: vi.fn(),
  builderOverview: vi.fn(),
  actorOverview: vi.fn(),
  identities: vi.fn(),
  logError: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@actorconsole/shared", () => ({ getLogger: () => ({ error: mocks.logError }) }));
vi.mock("@/lib/builders", () => ({
  BUILDER_WINDOWS: [7, 30, 90],
  getBuilderComparisonHistory: mocks.history,
  getBuildersForComparison: mocks.builders,
  getBuilderActorForComparison: mocks.actor,
  getBuilderComparisonOverview: mocks.builderOverview,
  getActorComparisonOverview: mocks.actorOverview,
  searchBuilderIdentities: mocks.identities,
  searchActorsForComparison: vi.fn(),
  searchBuildersForComparison: vi.fn(),
}));
vi.mock("@/components/comparison/public-comparison-items", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  builderCompareItem: (builder: PublicCompareItem) => ({ ...builder }),
  actorCompareItem: (_username: string, actor: PublicCompareItem) => ({ ...actor }),
}));

import { loadPublicComparison, loadPublicComparisonOverview, searchPublicComparison } from "./public-comparison";

const builder: PublicCompareItem = {
  id: "atlas",
  kind: "builder",
  username: "atlas",
  title: "Atlas",
  subtitle: "@atlas",
  window: 30,
  metrics: { activeUsers: 100 },
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.builders.mockResolvedValue([builder]);
  mocks.history.mockResolvedValue(new Map());
});

describe("public comparison history loading", () => {
  it("loads the builder overview without ranking or history requests", async () => {
    mocks.builderOverview.mockResolvedValue([builder]);
    expect(await loadPublicComparisonOverview("builder", ["atlas", "invalid/builder"], 90))
      .toEqual({ items: [builder], missing: 1 });
    expect(mocks.builderOverview).toHaveBeenCalledWith(["atlas"], 90);
    expect(mocks.builders).not.toHaveBeenCalled();
    expect(mocks.history).not.toHaveBeenCalled();
  });

  it("batches valid Actor selections and excludes missing catalog entries", async () => {
    const actor = { ...builder, kind: "actor", id: "atlas/scraper" };
    mocks.actorOverview.mockResolvedValue([{ username: "atlas", actor }]);
    expect(await loadPublicComparisonOverview("actor", ["atlas/scraper", "atlas/missing", "bad/name/extra"], 7))
      .toEqual({ items: [actor], missing: 2 });
    expect(mocks.actorOverview).toHaveBeenCalledWith([
      { username: "atlas", actorName: "scraper" },
      { username: "atlas", actorName: "missing" },
    ], 7);
    expect(mocks.actor).not.toHaveBeenCalled();
  });

  it("opens an empty comparison with no catalog requests", async () => {
    expect(await loadPublicComparison("builder", [], 30)).toEqual({ items: [], missing: 0 });
    expect(mocks.builders).not.toHaveBeenCalled();
    expect(mocks.history).not.toHaveBeenCalled();
  });

  it("loads builder metrics without waiting for historical snapshots when streaming the page", async () => {
    const result = await loadPublicComparison("builder", ["atlas"], 90, { includeHistory: false });
    expect(result.items[0]?.metrics.activeUsers).toBe(100);
    expect(mocks.history).not.toHaveBeenCalled();
  });

  it("returns the logo and name for picker results without loading comparison metrics", async () => {
    mocks.identities.mockResolvedValue([
      { username: "atlas", name: "Atlas", pictureUrl: "/atlas.png" },
    ]);
    expect(await searchPublicComparison("builder", "atlas", 90, { picker: true })).toEqual([
      expect.objectContaining({ id: "atlas", title: "Atlas", imageUrl: "/atlas.png", metrics: {} }),
    ]);
    expect(mocks.builders).not.toHaveBeenCalled();
  });
  it("excludes retired Actors from current comparisons", async () => {
    mocks.actor.mockResolvedValue({ ...builder, isAvailable: false });
    const result = await loadPublicComparison("actor", ["atlas/retired"], 30);
    expect(result).toEqual({ items: [], missing: 1 });
  });
  it("keeps incomplete portfolio snapshots as gaps while preserving observed zero", async () => {
    mocks.history.mockResolvedValue(
      new Map([
        [
          "atlas",
          [
            { date: "2026-10-02", users: 0, runs: 0, observed: true },
            { date: "2026-10-03", users: 25, runs: 80, observed: false },
          ],
        ],
      ]),
    );
    const result = await loadPublicComparison("builder", ["atlas", "missing", "bad/name"], 90);
    expect(mocks.history).toHaveBeenCalledWith(["atlas", "missing"], 90);
    expect(result.missing).toBe(2);
    expect(result.items[0]?.history).toEqual([
      { date: "2026-10-02", users: 0, runs: 0 },
      { date: "2026-10-03", users: null, runs: null },
    ]);
  });

  it("still returns the comparison metrics if historical storage is unavailable", async () => {
    mocks.history.mockRejectedValue(new Error("history unavailable"));
    const result = await loadPublicComparison("builder", ["atlas"], 30);
    expect(result.items[0]?.metrics.activeUsers).toBe(100);
    expect(result.items[0]?.history).toBeUndefined();
    expect(mocks.logError).toHaveBeenCalledOnce();
  });

  it("retains Actor history without requesting the builder portfolio history", async () => {
    const actor = {
      ...builder,
      kind: "actor",
      id: "atlas/scraper",
      history: [{ date: "2026-10-04", users: 10, runs: 50 }],
    };
    mocks.actor.mockResolvedValue(actor);
    const result = await loadPublicComparison("actor", ["atlas/scraper"], 7);
    expect(mocks.history).not.toHaveBeenCalled();
    expect(mocks.actor).toHaveBeenCalledWith("atlas", "scraper", 7);
    expect(result.items[0]?.history).toEqual(actor.history);
  });
});
