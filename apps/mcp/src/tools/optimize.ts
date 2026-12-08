import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { actorConsoleApi } from "../lib/actorconsole-api.js";
import { resolveInternalActorIds } from "../lib/actor-ids.js";
import { errorResult, jsonResult } from "../lib/respond.js";

const optimizationField = z.enum(["title", "description", "pricing"]);

const optimizationKind = z.enum([
  "GENERATE_IMPROVEMENTS",
  "REWRITE_COPY",
  "UPDATE_PRICING",
  "CUSTOM",
]);

async function createOptimizationRun(input: {
  actorIds: string[];
  kind: z.infer<typeof optimizationKind>;
  fields: Array<z.infer<typeof optimizationField>>;
}) {
  return actorConsoleApi<{ runId: string; queued: number }>("/actors/optimization/runs", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
}

function registerRewriteTool(
  server: McpServer,
  name: "rewrite_actor_title_description" | "rewrite_actor_listing",
  description: string,
  kind: z.infer<typeof optimizationKind>,
  fields: Array<z.infer<typeof optimizationField>>,
) {
  server.tool(name, description, { apifyActorId: z.string().min(1) }, async ({ apifyActorId }) => {
    try {
      const run = await createOptimizationRun({ actorIds: [apifyActorId], kind, fields });
      return jsonResult({
        ...run,
        apifyActorId,
        fields,
        note: "This creates reviewable proposals only. Use get_actor_optimization_run before apply_actor_changes.",
      });
    } catch (error) {
      return errorResult(`Failed to ${name.replaceAll("_", " ")}`, error);
    }
  });
}

export function registerOptimizeTools(server: McpServer) {
  server.tool(
    "analyze_actor",
    "Deprecated: use create_actor_optimization_run with kind=GENERATE_IMPROVEMENTS. Analyze an Actor listing and create reviewable improvement proposals without applying changes.",
    { apifyActorId: z.string().min(1) },
    async ({ apifyActorId }) => {
      try {
        return jsonResult(
          await createOptimizationRun({
            actorIds: [apifyActorId],
            kind: "GENERATE_IMPROVEMENTS",
            fields: ["title", "description", "pricing"],
          }),
        );
      } catch (error) {
        return errorResult("Failed to analyze actor", error);
      }
    },
  );

  registerRewriteTool(
    server,
    "rewrite_actor_title_description",
    "Deprecated: use create_actor_optimization_run with kind=REWRITE_COPY and fields title, description. Create reviewable title and description proposals for an Actor.",
    "REWRITE_COPY",
    ["title", "description"],
  );
  registerRewriteTool(
    server,
    "rewrite_actor_listing",
    "Deprecated: use create_actor_optimization_run with kind=GENERATE_IMPROVEMENTS and fields title, description. Create reviewable title and description proposals for an Actor.",
    "GENERATE_IMPROVEMENTS",
    ["title", "description"],
  );
  server.tool(
    "create_actor_optimization_run",
    "Create a proposal-generation run for one or more Actors and selected fields.",
    {
      actorIds: z.array(z.string().min(1)).min(1).max(10_000),
      kind: optimizationKind.optional().default("CUSTOM"),
      fields: z.array(optimizationField).min(1),
    },
    async (input) => {
      try {
        return jsonResult(await createOptimizationRun(input));
      } catch (error) {
        return errorResult("Failed to create actor optimization run", error);
      }
    },
  );

  server.tool(
    "get_actor_optimization_run",
    "Get proposal details, scores, issues, and application status for an optimization run.",
    { runId: z.string().min(1) },
    async ({ runId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/actors/optimization/runs/${encodeURIComponent(runId)}`),
        );
      } catch (error) {
        return errorResult("Failed to get actor optimization run", error);
      }
    },
  );

  server.tool(
    "apply_actor_changes",
    "Explicitly approve selected proposal fields and queue their application to Apify. This is a mutating operation.",
    {
      runId: z.string().min(1),
      items: z
        .array(z.object({ resultId: z.string().min(1), fields: z.array(optimizationField).min(1) }))
        .min(1),
      idempotencyKey: z.string().min(8).max(191),
    },
    async ({ runId, items, idempotencyKey }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/actors/optimization/runs/${encodeURIComponent(runId)}/approve`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "idempotency-key": idempotencyKey,
            },
            body: JSON.stringify({ items }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to apply actor changes", error);
      }
    },
  );

  server.tool(
    "recheck_optimization_result",
    "Re-run the listing check for one optimization result after the Actor changed, then read it with get_actor_optimization_run. Creates no Apify change.",
    { resultId: z.string().min(1) },
    async ({ resultId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(
            `/actors/optimization/results/${encodeURIComponent(resultId)}/recheck`,
            { method: "POST" },
          ),
        );
      } catch (error) {
        return errorResult("Failed to recheck optimization result", error);
      }
    },
  );

  server.tool(
    "get_actor_change_status",
    "Deprecated alias of get_actor_optimization_run. Get the current generation or application status for an Actor optimization run.",
    { runId: z.string().min(1) },
    async ({ runId }) => {
      try {
        return jsonResult(
          await actorConsoleApi(`/actors/optimization/runs/${encodeURIComponent(runId)}`),
        );
      } catch (error) {
        return errorResult("Failed to get actor change status", error);
      }
    },
  );

  server.tool(
    "list_actor_optimization_runs",
    "Page through past proposal runs, newest first, with each Actor's current and proposed score. Open one with get_actor_optimization_run.",
    {
      page: z.number().int().min(1).optional().default(1),
      limit: z.number().int().min(1).max(100).optional().default(20),
      kind: optimizationKind.optional(),
      status: z.string().trim().min(1).max(50).optional(),
    },
    async ({ page, limit, kind, status }) => {
      try {
        const query = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (kind) query.set("kind", kind);
        if (status) query.set("status", status);
        return jsonResult(await actorConsoleApi(`/actors/optimization/runs?${query}`));
      } catch (error) {
        return errorResult("Failed to list optimization runs", error);
      }
    },
  );

  server.tool(
    "get_actor_optimization_summary",
    "Read the latest proposal result, status, and score change for each of up to 100 Actors. Actors with no proposal yet are left out.",
    { actorIds: z.array(z.string().min(1)).min(1).max(100) },
    async ({ actorIds }) => {
      try {
        const ids = await resolveInternalActorIds(actorIds);
        const query = new URLSearchParams({ actorIds: ids.join(",") });
        return jsonResult({
          results: await actorConsoleApi<unknown[]>(`/actors/optimization/summary?${query}`),
        });
      } catch (error) {
        return errorResult("Failed to get optimization summary", error);
      }
    },
  );
}
