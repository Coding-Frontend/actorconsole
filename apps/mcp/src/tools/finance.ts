import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { actorConsoleApi } from "../lib/actorconsole-api.js";
import { resolveInternalActorId } from "../lib/actor-ids.js";
import { errorResult, jsonResult } from "../lib/respond.js";

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .optional();

function query(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

const JOB_PATHS = {
  actor_refresh: (id: string) => `/actors/refresh/${id}`,
  publishing_operation: (id: string) => `/bulk-publishing/operations/${id}`,
  inventory_refresh: (id: string) => `/bulk-publishing/inventory/refresh/${id}`,
} as const;

const TERMINAL_STATES = new Set(["completed", "failed", "succeeded", "cancelled", "canceled"]);
const POLL_INTERVAL_MS = 2_000;

interface JobStatus {
  state?: string;
  status?: string;
  [key: string]: unknown;
}

function isTerminal(job: JobStatus): boolean {
  const state = String(job.state ?? job.status ?? "").toLowerCase();
  return TERMINAL_STATES.has(state);
}

export function registerFinanceTools(server: McpServer) {
  server.tool(
    "get_profitability",
    "Read per-Actor profit: paying-user revenue minus Apify cost minus recorded external expenses on the same days. Needs an unrestricted credential.",
    { from: day, to: day, actorId: z.string().min(1).optional() },
    async ({ from, to, actorId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/intelligence/profitability${query({ from, to, actor: actorId })}`),
        );
      } catch (error) {
        return errorResult("Failed to get profitability", error);
      }
    },
  );

  server.tool(
    "list_actor_costs",
    "Page through recorded external expenses (50 per page) with totals by Actor. An empty ledger does not confirm zero external cost.",
    {
      from: day,
      to: day,
      actorId: z.string().min(1).optional(),
      page: z.number().int().min(1).max(10_000).optional().default(1),
    },
    async ({ from, to, actorId, page }) => {
      try {
        return jsonResult(
          await actorConsoleApi(
            `/intelligence/costs${query({ from, to, actor: actorId, page })}`,
          ),
        );
      } catch (error) {
        return errorResult("Failed to list Actor costs", error);
      }
    },
  );

  server.tool(
    "get_earnings_estimate",
    "Read estimated earnings per tracked Actor from public Store usage and pricing. These are estimates, not Apify payouts; use get_actor_revenue for synchronized revenue.",
    {},
    async () => {
      try {
        return jsonResult(await actorConsoleApi("/intelligence/earnings"));
      } catch (error) {
        return errorResult("Failed to get earnings estimate", error);
      }
    },
  );

  server.tool(
    "list_store_watches",
    "List public Store Actors this workspace watches for ranking, usage, rating, and pricing changes.",
    {},
    async () => {
      try {
        return jsonResult(await actorConsoleApi("/intelligence/watches"));
      } catch (error) {
        return errorResult("Failed to list Store watches", error);
      }
    },
  );

  server.tool(
    "add_store_watch",
    "Watch a public Store Actor (up to 100 per workspace). Use the Store catalog id from search_actors results.",
    { storeActorId: z.string().trim().min(1).max(100) },
    async ({ storeActorId }) => {
      try {
        return jsonResult(
          await actorConsoleApi("/intelligence/watches", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ storeActorId }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to add Store watch", error);
      }
    },
  );

  server.tool(
    "remove_store_watch",
    "Stop watching a public Store Actor by the watch id returned by list_store_watches.",
    { watchId: z.string().min(1) },
    async ({ watchId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/intelligence/watches/${encodeURIComponent(watchId)}`, {
            method: "DELETE",
          }),
        );
      } catch (error) {
        return errorResult("Failed to remove Store watch", error);
      }
    },
  );

  server.tool(
    "update_store_watch",
    "Turn change alerts on or off for a watched public Store Actor, by the watch id from list_store_watches.",
    { watchId: z.string().min(1), alertsEnabled: z.boolean() },
    async ({ watchId, alertsEnabled }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/intelligence/watches/${encodeURIComponent(watchId)}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ alertsEnabled }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to update Store watch", error);
      }
    },
  );

  server.tool(
    "add_actor_cost",
    "Record an external expense against a tracked Actor, such as a third-party API or proxy bill, so profitability subtracts it. Pass eventId to avoid recording the same expense twice. Needs the usage:write permission.",
    {
      actorId: z.string().min(1),
      source: z.string().trim().min(1).max(100),
      amountUsd: z.number().finite().min(0.000001).max(1_000_000),
      incurredAt: z.string().datetime().optional(),
      runId: z.string().trim().min(1).max(100).optional(),
      eventId: z.string().trim().min(1).max(100).optional(),
    },
    async ({ actorId, ...cost }) => {
      try {
        const id = await resolveInternalActorId(actorId);
        return jsonResult(
          await actorConsoleApi(`/intelligence/actors/${encodeURIComponent(id)}/costs`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(cost),
          }),
        );
      } catch (error) {
        return errorResult("Failed to add Actor cost", error);
      }
    },
  );

  server.tool(
    "delete_actor_cost",
    "Permanently delete one recorded external expense by the id from list_actor_costs. Requires confirm=true. Needs the usage:write permission.",
    { costId: z.string().min(1), confirm: z.literal(true) },
    async ({ costId }) => {
      try {
        await actorConsoleApi(`/intelligence/costs/${encodeURIComponent(costId)}`, {
          method: "DELETE",
        });
        return jsonResult({ deleted: true, costId });
      } catch (error) {
        return errorResult("Failed to delete Actor cost", error);
      }
    },
  );

  server.tool(
    "sync_financial_data",
    "Refresh usage, costs, or revenue data. scope=account refreshes the whole Apify account now; scope=actors queues a refresh job per tracked Actor (poll the returned jobIds with get_background_job kind=actor_refresh). Needs an unrestricted credential.",
    {
      report: z.enum(["usage", "costs", "revenue"]),
      scope: z.enum(["account", "actors"]).optional().default("account"),
    },
    async ({ report, scope }) => {
      try {
        const path = scope === "account" ? "account-refresh" : "sync";
        return jsonResult(await actorConsoleApi(`/actors/${report}/${path}`, { method: "POST" }));
      } catch (error) {
        return errorResult("Failed to sync financial data", error);
      }
    },
  );

  server.tool(
    "get_background_job",
    "Read a queued job's state, progress, result, and error. Set waitSeconds (max 40) to wait until it finishes. kind=actor_refresh covers sync_actors and sync_financial_data jobs; publishing_operation and inventory_refresh need publishing:read.",
    {
      kind: z.enum(["actor_refresh", "publishing_operation", "inventory_refresh"]),
      jobId: z.string().min(1),
      waitSeconds: z.number().int().min(0).max(40).optional().default(0),
    },
    async ({ kind, jobId, waitSeconds }) => {
      try {
        const path = JOB_PATHS[kind](encodeURIComponent(jobId));
        const deadline = Date.now() + waitSeconds * 1_000;
        let job = await actorConsoleApi<JobStatus>(path);
        while (!isTerminal(job) && Date.now() + POLL_INTERVAL_MS <= deadline) {
          await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
          job = await actorConsoleApi<JobStatus>(path);
        }
        return jsonResult({ ...job, finished: isTerminal(job) });
      } catch (error) {
        return errorResult("Failed to get background job", error);
      }
    },
  );
}
