import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { actorConsoleApi } from "../lib/actorconsole-api.js";
import { errorResult, jsonResult } from "../lib/respond.js";

interface LogoBatch {
  id: string;
  status: string;
  [key: string]: unknown;
}
const ACTIVE_LOGO_BATCH = new Set(["QUEUED", "RUNNING"]);
const LOGO_BATCH_POLL_MS = 2_000;

const SNAPSHOT_METADATA_KEYS =new Set(["id", "actorId", "capturedAt", "createdAt", "updatedAt"]);

interface Snapshot {
  id: string;
  capturedAt?: string;
  [key: string]: unknown;
}

/** Field-level differences between two stored snapshots, ignoring bookkeeping columns. */
export function diffSnapshots(from: Snapshot, to: Snapshot) {
  const keys = [...new Set([...Object.keys(from), ...Object.keys(to)])]
    .filter((key) => !SNAPSHOT_METADATA_KEYS.has(key))
    .sort();
  return keys
    .filter((key) => JSON.stringify(from[key] ?? null) !== JSON.stringify(to[key] ?? null))
    .map((field) => ({ field, before: from[field] ?? null, after: to[field] ?? null }));
}

export function registerMonitoringTools(server: McpServer) {
  server.tool(
    "list_logo_recommendations",
    "Page through logo recommendations for tracked Actors. Filter by search text, website (websiteId from includeSummary), or whether the Actor has a picture (thumbnail=missing). Pending items can be applied one at a time, in bulk with bulk_apply_logo_recommendations, or dismissed.",
    {
      status: z
        .enum(["PENDING", "APPLIED", "DISMISSED", "SUPERSEDED"])
        .optional()
        .default("PENDING"),
      page: z.number().int().min(1).optional().default(1),
      limit: z.number().int().min(1).max(200).optional().default(50),
      search: z.string().trim().min(1).max(200).optional(),
      websiteId: z.string().min(1).max(191).optional(),
      thumbnail: z.enum(["all", "missing", "existing"]).optional(),
      includeSummary: z.boolean().optional().default(false),
    },
    async ({ status, page, limit, search, websiteId, thumbnail, includeSummary }) => {
      try {
        const query = new URLSearchParams({ status, page: String(page), limit: String(limit) });
        if (search) query.set("q", search);
        if (websiteId) query.set("websiteId", websiteId);
        if (thumbnail) query.set("thumbnail", thumbnail);
        if (includeSummary) query.set("summary", "true");
        return jsonResult(await actorConsoleApi(`/actors/logo-recommendations?${query}`));
      } catch (error) {
        return errorResult("Failed to list logo recommendations", error);
      }
    },
  );

  server.tool(
    "apply_logo_recommendation",
    "Upload one pending recommended logo to its Actor on Apify. This changes the live Store listing; get explicit approval first.",
    { recommendationId: z.string().min(1) },
    async ({ recommendationId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(
            `/actors/logo-recommendations/${encodeURIComponent(recommendationId)}/apply`,
            { method: "POST" },
          ),
        );
      } catch (error) {
        return errorResult("Failed to apply logo recommendation", error);
      }
    },
  );

  server.tool(
    "dismiss_logo_recommendation",
    "Dismiss one pending logo recommendation without changing the Actor.",
    { recommendationId: z.string().min(1) },
    async ({ recommendationId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(
            `/actors/logo-recommendations/${encodeURIComponent(recommendationId)}/dismiss`,
            { method: "POST" },
          ),
        );
      } catch (error) {
        return errorResult("Failed to dismiss logo recommendation", error);
      }
    },
  );

  server.tool(
    "bulk_apply_logo_recommendations",
    "Queue a background batch that uploads many pending recommended logos to their Actors on Apify. This changes live Store listings; get explicit approval first. Track it with get_logo_apply_batch and cancel the rest with stop_logo_apply_batch.",
    { recommendationIds: z.array(z.string().min(1).max(191)).min(1).max(5_000) },
    async ({ recommendationIds }) => {
      try {
        return jsonResult(
          await actorConsoleApi("/actors/logo-recommendations/batches", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ids: recommendationIds }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to queue logo batch", error);
      }
    },
  );

  server.tool(
    "bulk_dismiss_logo_recommendations",
    "Dismiss many pending logo recommendations without changing the Actors. Returns the ids that were dismissed; ids no longer pending are skipped.",
    { recommendationIds: z.array(z.string().min(1).max(191)).min(1).max(5_000) },
    async ({ recommendationIds }) => {
      try {
        return jsonResult(
          await actorConsoleApi("/actors/logo-recommendations/dismiss", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ids: recommendationIds }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to dismiss logo recommendations", error);
      }
    },
  );

  server.tool(
    "get_logo_apply_batch",
    "Read a bulk logo batch's status and per-Actor outcomes. Without batchId it reads the workspace's active batch (null when none is running). Set waitSeconds (max 40) to wait until it finishes.",
    {
      batchId: z.string().min(1).optional(),
      waitSeconds: z.number().int().min(0).max(40).optional().default(0),
    },
    async ({ batchId, waitSeconds }) => {
      try {
        const read = async () =>
          batchId
            ? await actorConsoleApi<LogoBatch>(
                `/actors/logo-recommendations/batches/${encodeURIComponent(batchId)}`,
              )
            : (
                await actorConsoleApi<{ batch: LogoBatch | null }>(
                  "/actors/logo-recommendations/batches/active",
                )
              ).batch;
        const deadline = Date.now() + waitSeconds * 1_000;
        let batch = await read();
        while (
          batch &&
          ACTIVE_LOGO_BATCH.has(batch.status) &&
          Date.now() + LOGO_BATCH_POLL_MS <= deadline
        ) {
          await new Promise((resolve) => setTimeout(resolve, LOGO_BATCH_POLL_MS));
          batch = await read();
        }
        return jsonResult({
          batch,
          finished: batch ? !ACTIVE_LOGO_BATCH.has(batch.status) : null,
        });
      } catch (error) {
        return errorResult("Failed to get logo batch", error);
      }
    },
  );

  server.tool(
    "stop_logo_apply_batch",
    "Stop a bulk logo batch. The Actor in progress finishes; Actors not yet started go back to pending.",
    { batchId: z.string().min(1) },
    async ({ batchId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(
            `/actors/logo-recommendations/batches/${encodeURIComponent(batchId)}/stop`,
            { method: "POST" },
          ),
        );
      } catch (error) {
        return errorResult("Failed to stop logo batch", error);
      }
    },
  );

  server.tool(
    "list_keyword_watches",
    "List the keywords this workspace watches in Store research.",
    {},
    async () => {
      try {
        return jsonResult(await actorConsoleApi("/keywords/watchlist"));
      } catch (error) {
        return errorResult("Failed to list keyword watches", error);
      }
    },
  );

  server.tool(
    "add_keyword_watch",
    "Add a keyword to the workspace watchlist. Adding an existing keyword is a no-op.",
    { keyword: z.string().trim().min(1).max(120) },
    async ({ keyword }) => {
      try {
        return jsonResult(
          await actorConsoleApi("/keywords/watchlist", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ keyword }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to add keyword watch", error);
      }
    },
  );

  server.tool(
    "remove_keyword_watch",
    "Remove a keyword from the watchlist by the watch id returned by list_keyword_watches.",
    { watchId: z.string().min(1) },
    async ({ watchId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/keywords/watchlist/${encodeURIComponent(watchId)}`, {
            method: "DELETE",
          }),
        );
      } catch (error) {
        return errorResult("Failed to remove keyword watch", error);
      }
    },
  );

  server.tool(
    "get_actor_snapshots",
    "Read up to 60 recorded listing snapshots for one Actor, newest first.",
    { apifyActorId: z.string().min(1) },
    async ({ apifyActorId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/actors/${encodeURIComponent(apifyActorId)}/snapshots`),
        );
      } catch (error) {
        return errorResult("Failed to get Actor snapshots", error);
      }
    },
  );

  server.tool(
    "compare_actor_snapshots",
    "Diff two recorded listing snapshots of one Actor. Without snapshot ids it compares the newest snapshot with the one before it.",
    {
      apifyActorId: z.string().min(1),
      fromSnapshotId: z.string().min(1).optional(),
      toSnapshotId: z.string().min(1).optional(),
    },
    async ({ apifyActorId, fromSnapshotId, toSnapshotId }) => {
      try {
        const snapshots = await actorConsoleApi<Snapshot[]>(
          `/actors/${encodeURIComponent(apifyActorId)}/snapshots`,
        );
        const find = (id: string) => snapshots.find((snapshot) => snapshot.id === id);
        const to = toSnapshotId ? find(toSnapshotId) : snapshots[0];
        const from = fromSnapshotId ? find(fromSnapshotId) : snapshots[1];
        if (!to || !from) {
          return errorResult(
            "Failed to compare Actor snapshots: two snapshots are needed. Use get_actor_snapshots to see what is recorded.",
          );
        }
        return jsonResult({
          apifyActorId,
          from: { id: from.id, capturedAt: from.capturedAt ?? null },
          to: { id: to.id, capturedAt: to.capturedAt ?? null },
          changes: diffSnapshots(from, to),
        });
      } catch (error) {
        return errorResult("Failed to compare Actor snapshots", error);
      }
    },
  );

  server.tool(
    "list_actor_runs",
    "List recent synchronized runs for one Actor, with status and cost, newest first.",
    {
      apifyActorId: z.string().min(1),
      limit: z.number().int().min(1).max(100).optional().default(30),
    },
    async ({ apifyActorId, limit }) => {
      try {
        const id = await lookupInternalId(apifyActorId);
        const detail = await actorConsoleApi<{ runSnapshots?: unknown[] }>(
          `/actors/by-id/${encodeURIComponent(id)}`,
        );
        return jsonResult({
          apifyActorId,
          runs: (detail.runSnapshots ?? []).slice(0, limit),
        });
      } catch (error) {
        return errorResult("Failed to list Actor runs", error);
      }
    },
  );

  server.tool(
    "get_actor_run",
    "Read one Actor run's overview, log, dataset, or key-value store section.",
    {
      apifyActorId: z.string().min(1),
      runId: z.string().min(1),
      section: z
        .enum(["overview", "logs", "dataset", "key-value-store"])
        .optional()
        .default("overview"),
    },
    async ({ apifyActorId, runId, section }) => {
      try {
        const id = await lookupInternalId(apifyActorId);
        return jsonResult(
          await actorConsoleApi(
            `/actors/by-id/${encodeURIComponent(id)}/runs/${encodeURIComponent(runId)}?section=${section}`,
          ),
        );
      } catch (error) {
        return errorResult("Failed to get Actor run", error);
      }
    },
  );
}

/** Dashboard run routes use ActorConsole IDs; look one up from any Apify Actor ID. */
async function lookupInternalId(apifyActorId: string): Promise<string> {
  const result = await actorConsoleApi<{ actor?: { id?: string } }>(
    `/actors/${encodeURIComponent(apifyActorId)}`,
  );
  const id = result?.actor?.id;
  if (!id) throw new Error(`Actor ${apifyActorId} is not tracked in this workspace`);
  return id;
}
