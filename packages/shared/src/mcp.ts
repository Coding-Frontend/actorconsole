import type { McpCapability } from "./types/user.js";

export const MCP_TOOL_NAMES = [
  "get_workspace",
  "get_mcp_capabilities",
  "get_mcp_usage",
  "list_actors",
  "get_actor",
  "list_published_actors",
  "list_maintenance_actors",
  "list_deprecated_actors",
  "list_unpublished_actors",
  "list_publish_ready_actors",
  "sync_actors",
  "list_notifications",
  "get_unread_notification_count",
  "mark_notification_read",
  "mark_all_notifications_read",
  "analyze_actor",
  "rewrite_actor_title_description",
  "rewrite_actor_listing",
  "create_actor_optimization_run",
  "get_actor_optimization_run",
  "apply_actor_changes",
  "get_actor_change_status",
  "get_pricing",
  "set_pricing",
  "recommend_pricing",
  "get_pricing_history",
  "search_actors",
  "keyword_competitors",
  "get_usage_costs",
  "get_actor_performance",
  "get_actor_revenue",
  "get_workspace_usage",
  "get_workspace_revenue",
  "get_usage_history",
  "change_actor_store_status",
  "list_actor_status_operations",
  "get_actor_status_operation",
  "list_publishing_schedules",
  "get_publishing_schedule",
  "create_publishing_schedule",
  "update_publishing_schedule",
  "add_actors_to_publishing_schedule",
  "remove_actors_from_publishing_schedule",
  "pause_publishing_schedule",
  "resume_publishing_schedule",
  "run_publishing_schedule",
  "list_publishing_runs",
  "get_publishing_run",
  "requeue_publishing_actor",
  "delete_publishing_schedule",
  "recheck_optimization_result",
  "list_logo_recommendations",
  "apply_logo_recommendation",
  "dismiss_logo_recommendation",
  "list_keyword_watches",
  "add_keyword_watch",
  "remove_keyword_watch",
  "get_actor_snapshots",
  "compare_actor_snapshots",
  "list_actor_runs",
  "get_actor_run",
  "get_profitability",
  "list_actor_costs",
  "get_earnings_estimate",
  "list_store_watches",
  "add_store_watch",
  "remove_store_watch",
  "sync_financial_data",
  "get_background_job",
  "bulk_apply_logo_recommendations",
  "bulk_dismiss_logo_recommendations",
  "get_logo_apply_batch",
  "stop_logo_apply_batch",
  "update_actor_copy",
  "get_actor_analytics",
  "submit_actor_category_feedback",
  "list_actor_optimization_runs",
  "get_actor_optimization_summary",
  "update_store_watch",
  "add_actor_cost",
  "delete_actor_cost",
] as const;

/** Published version of @actorconsole/mcp. A test keeps this equal to apps/mcp/package.json. */
export const MCP_SERVER_VERSION = "0.3.0";

export type McpToolName = (typeof MCP_TOOL_NAMES)[number];

/** Public reference rendered by the dashboard documentation. Keep each tool's
 * behavior here in step with its MCP registration and API route. */
export const MCP_TOOL_SUMMARIES: Record<McpToolName, string> = {
  get_workspace: "Read the workspace and Apify connection status bound to this credential.",
  get_mcp_capabilities:
    "List this credential's permissions, Actor scope, tools, resources, and prompts.",
  get_mcp_usage: "Read this credential's per-tool calls, failures, latency, and last use.",
  list_actors:
    "Page through synchronized tracked Actors with status, search, and readiness filters.",
  get_actor: "Read one tracked Actor's cached metadata and recent copy and pricing history.",
  list_published_actors:
    "Deprecated: use list_actors with status=published. Lists public Actors that are neither deprecated nor under maintenance.",
  list_maintenance_actors:
    "Deprecated: use list_actors with status=maintenance. Lists tracked Actors marked as under maintenance.",
  list_deprecated_actors:
    "Deprecated: use list_actors with status=deprecated. Lists tracked Actors marked as deprecated.",
  list_unpublished_actors:
    "Deprecated: use list_actors with status=unpublished. Lists tracked private Actors.",
  list_publish_ready_actors:
    "Deprecated: use list_actors with status=publish-ready. Lists Actors whose synchronized listing passes readiness checks.",
  sync_actors: "Synchronize the tracked Actor inventory from the connected Apify account.",
  list_notifications: "Page and filter workspace and available Apify notifications.",
  get_unread_notification_count: "Count unread workspace and available Apify notifications.",
  mark_notification_read: "Mark one workspace or Apify notification as read.",
  mark_all_notifications_read:
    "Mark local notifications read and attempt the same for Apify notifications.",
  analyze_actor:
    "Deprecated: use create_actor_optimization_run with kind=GENERATE_IMPROVEMENTS. Queues an Actor listing audit with reviewable improvement proposals.",
  rewrite_actor_title_description:
    "Deprecated: use create_actor_optimization_run with kind=REWRITE_COPY and fields title, description. Queues reviewable proposals.",
  rewrite_actor_listing:
    "Deprecated: use create_actor_optimization_run with kind=GENERATE_IMPROVEMENTS. Queues reviewable title and description proposals.",
  create_actor_optimization_run: "Queue proposal generation for selected Actors and fields.",
  get_actor_optimization_run: "Read a proposal run's results, scores, issues, and status.",
  apply_actor_changes: "Approve selected proposal fields and queue application to Apify.",
  get_actor_change_status:
    "Deprecated: alias of get_actor_optimization_run; returns the same proposal run status.",
  get_pricing: "Read one Actor's synchronized current pay-per-event pricing.",
  set_pricing: "Apply pay-per-event pricing and record a change when Apify accepts it.",
  recommend_pricing: "Compare live Store listings and return a median-price recommendation.",
  get_pricing_history:
    "Deprecated: use get_pricing with includeHistory=true. Reads up to 180 recorded pricing changes, newest first.",
  search_actors:
    "Search the synchronized public Store catalog and return results with demand metrics.",
  keyword_competitors: "Return public Store matches and search metrics for a keyword.",
  get_usage_costs: "Read one Actor's synchronized runs and platform costs by day or month.",
  get_actor_performance: "Read one Actor's cached run, result, success, and platform-cost metrics.",
  get_actor_revenue:
    "Read one Actor's creator revenue, costs, profit, coverage, and report points.",
  get_workspace_usage: "Read workspace usage, costs, runs, and per-Actor data.",
  get_workspace_revenue: "Read workspace revenue, cost, profit, margin, and Actor data.",
  get_usage_history: "Read the combined workspace usage and revenue history.",
  change_actor_store_status:
    "Queue immediate maintenance or deprecated status changes for selected Actors.",
  list_actor_status_operations: "Page through durable Store status operations.",
  get_actor_status_operation: "Read one Store status operation and its per-Actor results.",
  list_publishing_schedules: "List workspace publishing schedules and recent runs.",
  get_publishing_schedule: "Read one ordered publishing schedule and recent runs.",
  create_publishing_schedule: "Create an ordered schedule, paused by default.",
  update_publishing_schedule: "Edit schedule settings or replace its ordered Actor queue.",
  add_actors_to_publishing_schedule: "Add Actors to a publishing schedule queue.",
  remove_actors_from_publishing_schedule: "Remove Actors from a publishing schedule queue.",
  pause_publishing_schedule: "Pause a publishing schedule.",
  resume_publishing_schedule: "Resume a publishing schedule.",
  run_publishing_schedule: "Queue an immediate publishing run, subject to Apify quota.",
  list_publishing_runs: "List recent execution records for a schedule.",
  get_publishing_run: "Read one execution record and its per-Actor results.",
  requeue_publishing_actor: "Move one blocked or failed Actor back to pending.",
  delete_publishing_schedule: "Permanently delete a publishing schedule and its queue (requires confirm).",
  recheck_optimization_result: "Re-run the listing check for one proposal result.",
  list_logo_recommendations: "Page through logo recommendations for tracked Actors.",
  apply_logo_recommendation: "Apply one pending logo recommendation to its Actor on Apify.",
  dismiss_logo_recommendation: "Dismiss one pending logo recommendation.",
  list_keyword_watches: "List the workspace's watched keywords.",
  add_keyword_watch: "Add a keyword to the workspace watchlist.",
  remove_keyword_watch: "Remove a keyword from the workspace watchlist.",
  get_actor_snapshots: "Read up to 60 recorded listing snapshots for one Actor, newest first.",
  compare_actor_snapshots:
    "Diff two listing snapshots of one Actor (default: newest against the previous one).",
  list_actor_runs: "List recent synchronized runs for one Actor.",
  get_actor_run: "Read one run's overview, log, dataset, or key-value store section.",
  get_profitability:
    "Read per-Actor profit (revenue minus Apify cost minus recorded external expenses) for a date range.",
  list_actor_costs: "Page through recorded external expenses with totals by Actor.",
  get_earnings_estimate: "Read estimated earnings per tracked Actor from public Store metrics.",
  list_store_watches: "List watched public Store Actors with their alert settings.",
  add_store_watch: "Watch a public Store Actor (up to 100 per workspace).",
  remove_store_watch: "Stop watching a public Store Actor.",
  sync_financial_data:
    "Queue or run a usage, costs, or revenue refresh for the account or tracked Actors.",
  get_background_job: "Read (and optionally wait for) a queued sync, refresh, or publishing job.",
  bulk_apply_logo_recommendations:
    "Queue a background batch that uploads many pending recommended logos to their Actors on Apify.",
  bulk_dismiss_logo_recommendations: "Dismiss many pending logo recommendations at once.",
  get_logo_apply_batch:
    "Read a bulk logo batch's status and per-Actor outcomes (default: the active batch).",
  stop_logo_apply_batch:
    "Stop a bulk logo batch; Actors not yet started go back to pending.",
  update_actor_copy:
    "Set an Actor's title, description, SEO title, or SEO description on Apify to exact text you supply.",
  get_actor_analytics: "Read one Actor's monthly Store analytics from Apify.",
  submit_actor_category_feedback:
    "Send Apify a correction request about an Actor's assigned Store categories.",
  list_actor_optimization_runs: "Page through past proposal runs with per-Actor scores.",
  get_actor_optimization_summary:
    "Read the latest proposal result and score for up to 100 Actors.",
  update_store_watch: "Turn alerts on or off for a watched public Store Actor.",
  add_actor_cost: "Record an external expense (for example an API bill) against a tracked Actor.",
  delete_actor_cost: "Delete one recorded external expense (requires confirm).",
};

/** Client-visible input guide for every registered tool. Names and defaults
 * mirror the schemas in apps/mcp/src/tools. */
export const MCP_TOOL_INPUTS: Record<McpToolName, string> = {
  get_workspace: "None.",
  get_mcp_capabilities: "None.",
  get_mcp_usage: "days (optional, 1–90; default 30).",
  list_actors:
    "status, page, limit (1–500), search, readiness, fields (top-level item keys to keep); all optional; page 1 and limit 100 by default.",
  get_actor: "apifyActorId (required).",
  list_published_actors: "limit (1–500; default 100) and page (default 1); both optional.",
  list_maintenance_actors: "limit (1–500; default 100) and page (default 1); both optional.",
  list_deprecated_actors: "limit (1–500; default 100) and page (default 1); both optional.",
  list_unpublished_actors: "limit (1–500; default 100) and page (default 1); both optional.",
  list_publish_ready_actors: "limit (1–500; default 100) and page (default 1); both optional.",
  sync_actors: "None.",
  list_notifications:
    "unreadOnly, source, type, from/to ISO timestamps, page (1–100), limit (1–100); all optional.",
  get_unread_notification_count: "None.",
  mark_notification_read: "notificationId (required).",
  mark_all_notifications_read: "None.",
  analyze_actor: "apifyActorId (required).",
  rewrite_actor_title_description: "apifyActorId (required).",
  rewrite_actor_listing: "apifyActorId (required).",
  create_actor_optimization_run:
    "actorIds (1–10,000 ActorConsole or Apify Actor IDs) and fields (required); kind (optional, default CUSTOM).",
  get_actor_optimization_run: "runId (required).",
  apply_actor_changes:
    "runId, items (resultId plus selected fields), and idempotencyKey (all required).",
  get_actor_change_status: "runId (required).",
  get_pricing: "apifyActorId (required); includeHistory (optional) adds recorded pricing changes.",
  set_pricing: "apifyActorId and pricing (required); reason (optional).",
  recommend_pricing: "apifyActorId (required).",
  get_pricing_history: "apifyActorId (required); limit (optional, 1–180; default 60).",
  search_actors: "query (required); limit (optional, 1–50; default 20).",
  keyword_competitors: "keyword (required); limit (optional, 1–50; default 20).",
  get_usage_costs:
    "apifyActorId (required); days (1–365, default 30), granularity, and mode (optional).",
  get_actor_performance: "apifyActorId (required); limit (optional, 1–180 days; default 60).",
  get_actor_revenue:
    "apifyActorId (required); limit (1–180 days, default 90), granularity, and mode (optional).",
  get_workspace_usage: "granularity (day/month) and mode (absolute/cumulative); both optional.",
  get_workspace_revenue: "granularity (day/month) and mode (absolute/cumulative); both optional.",
  get_usage_history: "granularity (day/month) and mode (absolute/cumulative); both optional.",
  change_actor_store_status:
    "actorIds (ActorConsole IDs), action, and idempotencyKey (all required).",
  list_actor_status_operations: "page (default 1) and limit (1–100, default 20); both optional.",
  get_actor_status_operation: "operationId (required).",
  list_publishing_schedules: "None.",
  get_publishing_schedule: "scheduleId (required).",
  create_publishing_schedule:
    "name, actorIds (ActorConsole IDs), and idempotencyKey (required); cronExpr, dailyLimit, and enabled (optional).",
  update_publishing_schedule:
    "scheduleId and idempotencyKey (required); name, actorIds, cronExpr, dailyLimit, and enabled (optional).",
  add_actors_to_publishing_schedule:
    "scheduleId, actorIds (ActorConsole IDs), and idempotencyKey (all required).",
  remove_actors_from_publishing_schedule:
    "scheduleId, actorIds (ActorConsole IDs), and idempotencyKey (all required).",
  pause_publishing_schedule: "scheduleId and idempotencyKey (required).",
  resume_publishing_schedule: "scheduleId and idempotencyKey (required).",
  run_publishing_schedule: "scheduleId and idempotencyKey (required).",
  list_publishing_runs: "scheduleId (required).",
  get_publishing_run: "scheduleId and runId (required).",
  requeue_publishing_actor:
    "scheduleId, actorId (ActorConsole ID), and idempotencyKey (all required).",
  delete_publishing_schedule: "scheduleId (required) and confirm=true (required).",
  recheck_optimization_result: "resultId (required).",
  list_logo_recommendations:
    "status (PENDING, APPLIED, DISMISSED, SUPERSEDED), page, limit (1–200), search, websiteId, thumbnail (all, missing, existing), and includeSummary; all optional.",
  apply_logo_recommendation: "recommendationId (required).",
  dismiss_logo_recommendation: "recommendationId (required).",
  list_keyword_watches: "None.",
  add_keyword_watch: "keyword (required).",
  remove_keyword_watch: "watchId (required).",
  get_actor_snapshots: "apifyActorId (required).",
  compare_actor_snapshots:
    "apifyActorId (required); fromSnapshotId and toSnapshotId (optional; default previous and newest).",
  list_actor_runs: "apifyActorId (required); limit (optional, 1–100; default 30).",
  get_actor_run:
    "apifyActorId and runId (required); section (overview, logs, dataset, key-value-store; default overview).",
  get_profitability: "from and to (optional YYYY-MM-DD); actorId (optional ActorConsole ID).",
  list_actor_costs: "from, to (optional dates), actorId (optional ActorConsole ID), page (optional).",
  get_earnings_estimate: "None.",
  list_store_watches: "None.",
  add_store_watch: "storeActorId (required; the Store catalog ID from search_actors).",
  remove_store_watch: "watchId (required).",
  sync_financial_data:
    "report (usage, costs, revenue; required); scope (account or actors; default account).",
  get_background_job:
    "kind (actor_refresh, publishing_operation, inventory_refresh) and jobId (required); waitSeconds (optional, 0–40).",
  bulk_apply_logo_recommendations: "recommendationIds (required, 1–5,000).",
  bulk_dismiss_logo_recommendations: "recommendationIds (required, 1–5,000).",
  get_logo_apply_batch:
    "batchId (optional; default the active batch); waitSeconds (optional, 0–40).",
  stop_logo_apply_batch: "batchId (required).",
  update_actor_copy:
    "apifyActorId (required); title (≤100), description (≤500), seoTitle (≤60), seoDescription (≤160), at least one; expectedCopy (optional conflict check).",
  get_actor_analytics: "apifyActorId (required); month (optional YYYY-MM; default current month).",
  submit_actor_category_feedback: "apifyActorId and details (10–2,000 characters) (required).",
  list_actor_optimization_runs:
    "page (default 1), limit (1–100, default 20), kind, and status; all optional.",
  get_actor_optimization_summary:
    "actorIds (required, 1–100 ActorConsole or Apify Actor IDs).",
  update_store_watch: "watchId and alertsEnabled (required).",
  add_actor_cost:
    "actorId (ActorConsole or Apify Actor ID), source, and amountUsd (required); incurredAt, runId, and eventId (optional).",
  delete_actor_cost: "costId and confirm=true (required).",
};

export const MCP_TOOL_GROUPS: ReadonlyArray<{ label: string; tools: readonly McpToolName[] }> = [
  { label: "Workspace", tools: ["get_workspace", "get_mcp_capabilities", "get_mcp_usage"] },
  {
    label: "Actors",
    tools: [
      "list_actors",
      "get_actor",
      "update_actor_copy",
      "get_actor_analytics",
      "submit_actor_category_feedback",
      "list_published_actors",
      "list_maintenance_actors",
      "list_deprecated_actors",
      "list_unpublished_actors",
      "list_publish_ready_actors",
      "sync_actors",
    ],
  },
  {
    label: "Notifications",
    tools: [
      "list_notifications",
      "get_unread_notification_count",
      "mark_notification_read",
      "mark_all_notifications_read",
    ],
  },
  {
    label: "Optimization",
    tools: [
      "analyze_actor",
      "rewrite_actor_title_description",
      "rewrite_actor_listing",
      "create_actor_optimization_run",
      "get_actor_optimization_run",
      "apply_actor_changes",
      "get_actor_change_status",
      "recheck_optimization_result",
      "list_actor_optimization_runs",
      "get_actor_optimization_summary",
    ],
  },
  {
    label: "Logos",
    tools: [
      "list_logo_recommendations",
      "apply_logo_recommendation",
      "dismiss_logo_recommendation",
      "bulk_apply_logo_recommendations",
      "bulk_dismiss_logo_recommendations",
      "get_logo_apply_batch",
      "stop_logo_apply_batch",
    ],
  },
  {
    label: "Monitoring and history",
    tools: [
      "list_keyword_watches",
      "add_keyword_watch",
      "remove_keyword_watch",
      "list_store_watches",
      "add_store_watch",
      "remove_store_watch",
      "update_store_watch",
      "get_actor_snapshots",
      "compare_actor_snapshots",
      "list_actor_runs",
      "get_actor_run",
    ],
  },
  {
    label: "Pricing and Store research",
    tools: [
      "get_pricing",
      "set_pricing",
      "recommend_pricing",
      "get_pricing_history",
      "search_actors",
      "keyword_competitors",
    ],
  },
  {
    label: "Usage and revenue",
    tools: [
      "get_usage_costs",
      "get_actor_performance",
      "get_actor_revenue",
      "get_workspace_usage",
      "get_workspace_revenue",
      "get_usage_history",
      "get_profitability",
      "list_actor_costs",
      "add_actor_cost",
      "delete_actor_cost",
      "get_earnings_estimate",
      "sync_financial_data",
      "get_background_job",
    ],
  },
  {
    label: "Publishing",
    tools: [
      "change_actor_store_status",
      "list_actor_status_operations",
      "get_actor_status_operation",
      "delete_publishing_schedule",
      "list_publishing_schedules",
      "get_publishing_schedule",
      "create_publishing_schedule",
      "update_publishing_schedule",
      "add_actors_to_publishing_schedule",
      "remove_actors_from_publishing_schedule",
      "pause_publishing_schedule",
      "resume_publishing_schedule",
      "run_publishing_schedule",
      "list_publishing_runs",
      "get_publishing_run",
      "requeue_publishing_actor",
    ],
  },
];

export const MCP_TOOL_CAPABILITIES: Partial<Record<McpToolName, McpCapability>> = {
  get_workspace: "workspace:read",
  get_mcp_usage: "workspace:read",
  list_actors: "actors:read",
  get_actor: "actors:read",
  list_published_actors: "actors:read",
  list_maintenance_actors: "actors:read",
  list_deprecated_actors: "actors:read",
  list_unpublished_actors: "actors:read",
  list_publish_ready_actors: "actors:read",
  sync_actors: "actors:sync",
  list_notifications: "notifications:read",
  get_unread_notification_count: "notifications:read",
  mark_notification_read: "notifications:write",
  mark_all_notifications_read: "notifications:write",
  analyze_actor: "actors:optimize",
  rewrite_actor_title_description: "actors:optimize",
  rewrite_actor_listing: "actors:optimize",
  create_actor_optimization_run: "actors:optimize",
  get_actor_optimization_run: "actors:optimize",
  get_actor_change_status: "actors:optimize",
  apply_actor_changes: "actors:write",
  get_pricing: "pricing:read",
  recommend_pricing: "pricing:read",
  get_pricing_history: "pricing:read",
  set_pricing: "pricing:write",
  search_actors: "actors:read",
  keyword_competitors: "actors:read",
  get_usage_costs: "usage:read",
  get_actor_performance: "usage:read",
  get_actor_revenue: "usage:read",
  get_workspace_usage: "usage:read",
  get_workspace_revenue: "usage:read",
  get_usage_history: "usage:read",
  change_actor_store_status: "publishing:write",
  list_actor_status_operations: "publishing:read",
  get_actor_status_operation: "publishing:read",
  list_publishing_schedules: "publishing:read",
  get_publishing_schedule: "publishing:read",
  list_publishing_runs: "publishing:read",
  get_publishing_run: "publishing:read",
  create_publishing_schedule: "publishing:write",
  update_publishing_schedule: "publishing:write",
  add_actors_to_publishing_schedule: "publishing:write",
  remove_actors_from_publishing_schedule: "publishing:write",
  pause_publishing_schedule: "publishing:write",
  resume_publishing_schedule: "publishing:write",
  requeue_publishing_actor: "publishing:write",
  run_publishing_schedule: "publishing:run",
  delete_publishing_schedule: "publishing:write",
  recheck_optimization_result: "actors:optimize",
  list_logo_recommendations: "actors:read",
  apply_logo_recommendation: "actors:write",
  dismiss_logo_recommendation: "actors:write",
  list_keyword_watches: "actors:read",
  add_keyword_watch: "actors:write",
  remove_keyword_watch: "actors:write",
  get_actor_snapshots: "actors:read",
  compare_actor_snapshots: "actors:read",
  list_actor_runs: "actors:read",
  get_actor_run: "actors:read",
  get_profitability: "usage:read",
  list_actor_costs: "usage:read",
  get_earnings_estimate: "usage:read",
  list_store_watches: "actors:read",
  add_store_watch: "actors:write",
  remove_store_watch: "actors:write",
  sync_financial_data: "actors:sync",
  get_background_job: "actors:read",
  bulk_apply_logo_recommendations: "actors:write",
  bulk_dismiss_logo_recommendations: "actors:write",
  get_logo_apply_batch: "actors:read",
  stop_logo_apply_batch: "actors:write",
  update_actor_copy: "actors:write",
  get_actor_analytics: "actors:read",
  submit_actor_category_feedback: "actors:write",
  list_actor_optimization_runs: "actors:optimize",
  get_actor_optimization_summary: "actors:optimize",
  update_store_watch: "actors:write",
  add_actor_cost: "usage:write",
  delete_actor_cost: "usage:write",
};

/** Extra permissions enforced by the API in addition to the tool's primary group. */
export const MCP_TOOL_ADDITIONAL_CAPABILITIES: Partial<
  Record<McpToolName, readonly McpCapability[]>
> = {
  change_actor_store_status: ["actors:write"],
};

export const MCP_RESOURCE_URIS = [
  "actorconsole://workspace",
  "actorconsole://actors",
  "actorconsole://actors/{actorId}",
  "actorconsole://actors/{actorId}/snapshots",
  "actorconsole://actors/{actorId}/pricing",
  "actorconsole://actors/{actorId}/runs",
  "actorconsole://notifications",
  "actorconsole://publishing/schedules",
] as const;

export const MCP_RESOURCE_CAPABILITIES: Record<(typeof MCP_RESOURCE_URIS)[number], McpCapability> =
  {
    "actorconsole://workspace": "workspace:read",
    "actorconsole://actors": "actors:read",
    "actorconsole://actors/{actorId}": "actors:read",
    "actorconsole://actors/{actorId}/snapshots": "actors:read",
    "actorconsole://actors/{actorId}/pricing": "pricing:read",
    "actorconsole://actors/{actorId}/runs": "actors:read",
    "actorconsole://notifications": "notifications:read",
    "actorconsole://publishing/schedules": "publishing:read",
  };

export const MCP_PROMPT_NAMES = [
  "optimize_actor_listing",
  "triage_maintenance_actors",
  "prepare_publishing_schedule",
  "review_deprecated_actors",
  "weekly_portfolio_review",
  "competitor_teardown",
  "pricing_review",
  "incident_triage",
] as const;

export const MCP_PROMPT_CAPABILITIES: Record<(typeof MCP_PROMPT_NAMES)[number], McpCapability> = {
  optimize_actor_listing: "actors:optimize",
  triage_maintenance_actors: "actors:read",
  prepare_publishing_schedule: "publishing:write",
  review_deprecated_actors: "actors:read",
  weekly_portfolio_review: "actors:read",
  competitor_teardown: "actors:read",
  pricing_review: "pricing:read",
  incident_triage: "actors:read",
};

export const MCP_PROMPT_ADDITIONAL_CAPABILITIES: Partial<
  Record<(typeof MCP_PROMPT_NAMES)[number], readonly McpCapability[]>
> = {
  prepare_publishing_schedule: ["actors:read"],
  weekly_portfolio_review: ["usage:read"],
  incident_triage: ["usage:read"],
};

/** MCP tool annotations so clients can auto-approve reads and warn on writes. */
export interface McpToolAnnotation {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}

const READ_ONLY_TOOLS: readonly McpToolName[] = [
  "get_workspace",
  "get_mcp_capabilities",
  "get_mcp_usage",
  "list_actors",
  "get_actor",
  "list_published_actors",
  "list_maintenance_actors",
  "list_deprecated_actors",
  "list_unpublished_actors",
  "list_publish_ready_actors",
  "list_notifications",
  "get_unread_notification_count",
  "get_actor_optimization_run",
  "get_actor_change_status",
  "get_pricing",
  "recommend_pricing",
  "get_pricing_history",
  "search_actors",
  "keyword_competitors",
  "get_usage_costs",
  "get_actor_performance",
  "get_actor_revenue",
  "get_workspace_usage",
  "get_workspace_revenue",
  "get_usage_history",
  "list_actor_status_operations",
  "get_actor_status_operation",
  "list_publishing_schedules",
  "get_publishing_schedule",
  "list_publishing_runs",
  "get_publishing_run",
  "list_logo_recommendations",
  "list_keyword_watches",
  "get_actor_snapshots",
  "compare_actor_snapshots",
  "list_actor_runs",
  "get_actor_run",
  "get_profitability",
  "list_actor_costs",
  "get_earnings_estimate",
  "list_store_watches",
  "get_background_job",
  "get_logo_apply_batch",
  "get_actor_analytics",
  "list_actor_optimization_runs",
  "get_actor_optimization_summary",
];

/** Tools that remove data or change a live Apify listing and cannot simply be repeated to undo. */
const DESTRUCTIVE_TOOLS: readonly McpToolName[] = [
  "apply_actor_changes",
  "set_pricing",
  "change_actor_store_status",
  "run_publishing_schedule",
  "delete_publishing_schedule",
  "apply_logo_recommendation",
  "remove_keyword_watch",
  "remove_store_watch",
  "remove_actors_from_publishing_schedule",
  "bulk_apply_logo_recommendations",
  "update_actor_copy",
  "delete_actor_cost",
];

/** Repeating the same call leaves the workspace in the same state. */
const IDEMPOTENT_WRITE_TOOLS: readonly McpToolName[] = [
  "mark_notification_read",
  "mark_all_notifications_read",
  "apply_actor_changes",
  "set_pricing",
  "change_actor_store_status",
  "update_publishing_schedule",
  "add_actors_to_publishing_schedule",
  "remove_actors_from_publishing_schedule",
  "pause_publishing_schedule",
  "resume_publishing_schedule",
  "dismiss_logo_recommendation",
  "add_keyword_watch",
  "remove_keyword_watch",
  "add_store_watch",
  "remove_store_watch",
  "delete_publishing_schedule",
  "bulk_dismiss_logo_recommendations",
  "stop_logo_apply_batch",
  "update_actor_copy",
  "update_store_watch",
  "delete_actor_cost",
];

/** Tools that reach Apify or public Store data beyond the ActorConsole database. */
const OPEN_WORLD_TOOLS: readonly McpToolName[] = [
  "sync_actors",
  "set_pricing",
  "apply_actor_changes",
  "change_actor_store_status",
  "run_publishing_schedule",
  "apply_logo_recommendation",
  "sync_financial_data",
  "get_actor_run",
  "recommend_pricing",
  "bulk_apply_logo_recommendations",
  "update_actor_copy",
  "get_actor_analytics",
  "submit_actor_category_feedback",
];

export const MCP_TOOL_ANNOTATIONS: Record<McpToolName, McpToolAnnotation> = Object.fromEntries(
  MCP_TOOL_NAMES.map((name) => {
    const readOnly = READ_ONLY_TOOLS.includes(name);
    return [
      name,
      {
        readOnlyHint: readOnly,
        destructiveHint: !readOnly && DESTRUCTIVE_TOOLS.includes(name),
        idempotentHint: readOnly || IDEMPOTENT_WRITE_TOOLS.includes(name),
        openWorldHint: OPEN_WORLD_TOOLS.includes(name),
      },
    ];
  }),
) as Record<McpToolName, McpToolAnnotation>;

/** Tools kept for compatibility, with the call that replaces each. */
export const MCP_DEPRECATED_TOOLS: Partial<Record<McpToolName, string>> = {
  list_published_actors: "list_actors with status=published",
  list_maintenance_actors: "list_actors with status=maintenance",
  list_deprecated_actors: "list_actors with status=deprecated",
  list_unpublished_actors: "list_actors with status=unpublished",
  list_publish_ready_actors: "list_actors with status=publish-ready",
  analyze_actor: "create_actor_optimization_run with kind=GENERATE_IMPROVEMENTS",
  rewrite_actor_title_description: "create_actor_optimization_run with kind=REWRITE_COPY",
  rewrite_actor_listing: "create_actor_optimization_run with kind=GENERATE_IMPROVEMENTS",
  get_actor_change_status: "get_actor_optimization_run",
  get_pricing_history: "get_pricing with includeHistory=true",
};
