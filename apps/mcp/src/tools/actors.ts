import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { actorConsoleApi } from "../lib/actorconsole-api.js";
import { jsonResult, errorResult } from "../lib/respond.js";

interface TrackedActor {
  apifyActorId: string;
  username: string;
  actorName: string;
  title: string | null;
  description: string | null;
  currentImageUrl: string | null;
  currentPricing: unknown;
  storeIsPublic: boolean | null;
  storeIsDeprecated: boolean | null;
  storeNotice: string | null;
  publishReady: boolean | null;
  updatedAt: string;
}

const actorStatus = z.enum([
  "all",
  "published",
  "maintenance",
  "deprecated",
  "unpublished",
  "publish-ready",
]);

interface ActorPage {
  items: TrackedActor[];
  total: number;
  page: number;
  limit: number;
  cached: boolean;
  synchronizedAt: string | null;
}

async function listActors(
  status: z.infer<typeof actorStatus>,
  input: { limit: number; page?: number; q?: string; readiness?: string; fields?: string[] },
) {
  const query = new URLSearchParams({
    status,
    limit: String(input.limit),
    page: String(input.page ?? 1),
    format: "page",
  });
  if (input.q) query.set("q", input.q);
  if (input.readiness) query.set("readiness", input.readiness);
  const result = await actorConsoleApi<ActorPage>(`/actors?${query.toString()}`);
  return input.fields?.length ? pickItemFields(result, input.fields) : result;
}

/** Keep only the requested top-level keys on each item to shrink large listings. */
function pickItemFields(page: ActorPage, fields: string[]): ActorPage {
  if (!page || !Array.isArray(page.items)) return page;
  return {
    ...page,
    items: page.items.map((item) =>
      Object.fromEntries(
        Object.entries(item as unknown as Record<string, unknown>).filter(([key]) =>
          fields.includes(key),
        ),
      ),
    ) as unknown as TrackedActor[],
  };
}

function registerStatusTool(
  server: McpServer,
  name:
    | "list_published_actors"
    | "list_maintenance_actors"
    | "list_deprecated_actors"
    | "list_unpublished_actors"
    | "list_publish_ready_actors",
  status: Exclude<z.infer<typeof actorStatus>, "all">,
  description: string,
) {
  server.tool(
    name,
    `Deprecated: use list_actors with status=${status}. ${description}`,
    {
      limit: z.number().int().min(1).max(500).optional().default(100),
      page: z.number().int().min(1).optional().default(1),
    },
    async ({ limit, page }) => {
      try {
        return jsonResult(await listActors(status, { limit, page }));
      } catch (error) {
        return errorResult(`Failed to ${name.replaceAll("_", " ")}`, error);
      }
    },
  );
}

export function registerActorTools(server: McpServer) {
  server.tool(
    "list_actors",
    "List the actors tracked in your ActorConsole workspace.",
    {
      status: actorStatus.optional().default("all"),
      page: z.number().int().min(1).optional().default(1),
      limit: z.number().int().min(1).max(500).optional().default(100),
      search: z.string().trim().max(120).optional(),
      fields: z
        .array(z.string().min(1).max(60))
        .max(30)
        .optional()
        .describe("Top-level item keys to keep, for example apifyActorId and title"),
      readiness: z
        .enum([
          "all",
          "ready",
          "needs-attention",
          "unknown",
          "missing-description",
          "missing-readme",
          "missing-input-schema",
          "missing-output-schema",
          "missing-key-value-store-schema",
          "missing-tagged-build",
          "missing-public-profile",
          "email-not-verified",
          "disposable-email",
        ])
        .optional()
        .default("all"),
    },
    async ({ status, page, limit, search, readiness, fields }) => {
      try {
        return jsonResult(await listActors(status, { page, limit, q: search, readiness, fields }));
      } catch (err) {
        return errorResult("Failed to list actors", err);
      }
    },
  );

  registerStatusTool(
    server,
    "list_published_actors",
    "published",
    "List public, non-deprecated Actors that are not under maintenance.",
  );
  registerStatusTool(
    server,
    "list_maintenance_actors",
    "maintenance",
    "List Actors currently marked as under maintenance.",
  );
  registerStatusTool(
    server,
    "list_deprecated_actors",
    "deprecated",
    "List deprecated Actors in this workspace.",
  );
  registerStatusTool(
    server,
    "list_unpublished_actors",
    "unpublished",
    "List private or otherwise unpublished Actors in this workspace.",
  );
  registerStatusTool(
    server,
    "list_publish_ready_actors",
    "publish-ready",
    "List Actors whose synchronized listing passes publish-readiness checks.",
  );

  server.tool(
    "get_actor",
    "Get synchronized Actor metadata, recent copy and pricing history, and website classification.",
    {
      apifyActorId: z.string().min(1).describe("The actor ID (for example, username~actor-name)"),
    },
    async ({ apifyActorId }) => {
      try {
        return jsonResult(
          await actorConsoleApi<unknown>(`/actors/${encodeURIComponent(apifyActorId)}`),
        );
      } catch (err) {
        return errorResult("Failed to get actor", err);
      }
    },
  );

  server.tool(
    "sync_actors",
    "Synchronize this workspace's Actor inventory from the connected Apify account.",
    {},
    async () => {
      try {
        return jsonResult(await actorConsoleApi("/actors/sync", { method: "POST" }));
      } catch (error) {
        return errorResult("Failed to sync actors", error);
      }
    },
  );
  server.tool(
    "update_actor_copy",
    "Set an Actor's title, description, SEO title, or SEO description on Apify to the exact text given (no AI rewrite). This changes the live Store listing; get explicit approval first. Pass expectedCopy (the values you last read) to fail with a conflict instead of overwriting someone else's edit. Needs the AI copy plan feature.",
    {
      apifyActorId: z.string().min(1),
      title: z.string().min(1).max(100).optional(),
      description: z.string().min(1).max(500).optional(),
      seoTitle: z.string().min(1).max(60).optional(),
      seoDescription: z.string().min(1).max(160).optional(),
      expectedCopy: z
        .object({
          title: z.string().nullable(),
          description: z.string().nullable(),
          seoTitle: z.string().nullable(),
          seoDescription: z.string().nullable(),
        })
        .optional(),
    },
    async ({ apifyActorId, expectedCopy, ...copy }) => {
      const fields = Object.fromEntries(
        Object.entries(copy).filter(([, value]) => value !== undefined),
      );
      if (Object.keys(fields).length === 0) {
        return errorResult(
          "Failed to update Actor copy: give at least one of title, description, seoTitle, or seoDescription.",
        );
      }
      try {
        return jsonResult(
          await actorConsoleApi(`/actors/${encodeURIComponent(apifyActorId)}/copy`, {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ...fields, ...(expectedCopy ? { expectedCopy } : {}) }),
          }),
        );
      } catch (error) {
        return errorResult("Failed to update Actor copy", error);
      }
    },
  );

  server.tool(
    "get_actor_analytics",
    "Read one Actor's Store analytics for a month, live from Apify (defaults to the current month).",
    {
      apifyActorId: z.string().min(1),
      month: z
        .string()
        .regex(/^\d{4}-\d{2}$/, "Use YYYY-MM")
        .optional(),
    },
    async ({ apifyActorId, month }) => {
      try {
        const query = month ? `?month=${month}-01` : "";
        return jsonResult(
          await actorConsoleApi(`/actors/${encodeURIComponent(apifyActorId)}/analytics${query}`),
        );
      } catch (error) {
        return errorResult("Failed to get Actor analytics", error);
      }
    },
  );

  server.tool(
    "submit_actor_category_feedback",
    "Send Apify a correction request about the Store categories it assigned to an Actor. Apify reviews it; categories do not change immediately.",
    {
      apifyActorId: z.string().min(1),
      details: z.string().trim().min(10).max(2_000),
    },
    async ({ apifyActorId, details }) => {
      try {
        return jsonResult(
          await actorConsoleApi(
            `/actors/${encodeURIComponent(apifyActorId)}/categories/feedback`,
            {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ details }),
            },
          ),
        );
      } catch (error) {
        return errorResult("Failed to submit category feedback", error);
      }
    },
  );
}
