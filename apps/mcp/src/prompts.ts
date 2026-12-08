import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

function userPrompt(text: string) {
  return { messages: [{ role: "user" as const, content: { type: "text" as const, text } }] };
}

export function registerPrompts(server: McpServer) {
  server.registerPrompt(
    "optimize_actor_listing",
    {
      title: "Optimize Actor listing",
      description: "Analyze and improve an Actor listing with an explicit review/apply boundary.",
      argsSchema: { apifyActorId: z.string().min(1) },
    },
    async ({ apifyActorId }) =>
      userPrompt(
        `Analyze ${apifyActorId} with analyze_actor. Poll get_actor_optimization_run until proposals are ready. Summarize the score, evidence, and proposed field changes. Do not call apply_actor_changes until I explicitly approve the exact proposal, result IDs, fields, and idempotency key.`,
      ),
  );

  server.registerPrompt(
    "triage_maintenance_actors",
    {
      title: "Triage maintenance Actors",
      description: "Inspect maintenance Actors and report readiness and blockers without mutation.",
      argsSchema: {},
    },
    async () =>
      userPrompt(
        "List maintenance Actors and inspect each Actor's synchronized readiness. If this credential also has usage:read, include latest usage. Group them into ready, needs changes, and blocked. Do not clear maintenance or publish anything.",
      ),
  );

  server.registerPrompt(
    "prepare_publishing_schedule",
    {
      title: "Prepare publishing schedule",
      description: "Prepare a safe, paused, quota-aware publishing schedule.",
      argsSchema: { dailyLimit: z.string().optional() },
    },
    async ({ dailyLimit }) =>
      userPrompt(
        `Review publish-ready Actors and propose an ordered publishing schedule with a daily limit of ${dailyLimit || "5"}. Create it paused with an idempotency key only after I approve the Actor list. Explain blockers and wait for separate approval before resuming or running it.`,
      ),
  );

  server.registerPrompt(
    "review_deprecated_actors",
    {
      title: "Review deprecated Actors",
      description: "Assess whether deprecated Actors should be restored, replaced, or retained.",
      argsSchema: { apifyActorId: z.string().optional() },
    },
    async ({ apifyActorId }) =>
      userPrompt(
        apifyActorId
          ? `Review deprecated Actor ${apifyActorId} with get_actor. If actors:optimize is available, you may also call analyze_actor. Report evidence, risks, and a recommended action. Do not mutate the Actor.`
          : "List deprecated Actors and review their synchronized metadata. Include performance only if usage:read is available. Rank recommended actions and do not mutate any Actor.",
      ),
  );

  server.registerPrompt(
    "weekly_portfolio_review",
    {
      title: "Weekly portfolio review",
      description: "Summarize Actor health, usage, revenue, and open work for the past week.",
      argsSchema: { days: z.string().optional() },
    },
    async ({ days }) =>
      userPrompt(
        `Review the whole Actor portfolio for the last ${days || "7"} days. Use list_actors, get_workspace_revenue, get_workspace_usage, list_notifications with unreadOnly, and get_profitability if available. Report revenue, cost and profit changes, Actors with falling success rates, unread alerts, and pending logo recommendations. End with a ranked list of next actions. Read-only: do not change any Actor, pricing, or schedule.`,
      ),
  );

  server.registerPrompt(
    "competitor_teardown",
    {
      title: "Competitor teardown",
      description: "Compare an Actor's listing against the Store results for a keyword.",
      argsSchema: { apifyActorId: z.string().min(1), keyword: z.string().min(1) },
    },
    async ({ apifyActorId, keyword }) =>
      userPrompt(
        `Compare ${apifyActorId} with the public Store results for "${keyword}". Use get_actor for our listing and keyword_competitors and search_actors for competitors. Compare title, description, pricing, users, runs, and rating. Identify where we rank, the gaps, and concrete listing changes. Do not call create_actor_optimization_run or apply_actor_changes unless I ask.`,
      ),
  );

  server.registerPrompt(
    "pricing_review",
    {
      title: "Pricing review",
      description: "Review one Actor's pricing history and market position without changing it.",
      argsSchema: { apifyActorId: z.string().min(1) },
    },
    async ({ apifyActorId }) =>
      userPrompt(
        `Review pricing for ${apifyActorId}. Call get_pricing with includeHistory=true and recommend_pricing. Explain the current events, past changes and their effect, and how the recommendation compares. Propose a change with reasoning, but do not call set_pricing until I approve the exact pricing.`,
      ),
  );

  server.registerPrompt(
    "incident_triage",
    {
      title: "Incident triage",
      description: "Investigate failing or degraded Actors from recent runs and notifications.",
      argsSchema: { apifyActorId: z.string().optional() },
    },
    async ({ apifyActorId }) =>
      userPrompt(
        apifyActorId
          ? `Triage ${apifyActorId}. Use list_actor_runs, get_actor_run with section=logs on the latest failed run, get_actor_performance, and compare_actor_snapshots to see whether the listing or build changed. Report the likely cause, evidence, and a suggested fix. Do not change maintenance status or pricing.`
          : "Triage degraded Actors. Use list_notifications with unreadOnly, then get_actor_performance for affected Actors and list_actor_runs for the worst ones. Group Actors by likely cause and rank by impact. Do not change any Actor.",
      ),
  );
}
