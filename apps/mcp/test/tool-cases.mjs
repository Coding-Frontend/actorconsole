// Endpoint expectations are deliberately independent of the MCP handlers.
const actor = "owner~actor";
const schedule = "schedule-1";
const key = "mcp-contract-key";
const actorIds = ["actor-1"];
const pricing = {
  model: "PAY_PER_EVENT",
  events: { result: { eventTitle: "Result", eventPriceUsd: 0.01 } },
};
const read = (path, args = {}, query = {}) => ({ path, args, query, method: "GET" });
const write = (path, method, args = {}, body, idempotency = false) => ({
  path,
  args,
  method,
  body,
  idempotency,
});
const scheduleAction = (action) =>
  write(
    `/bulk-publishing/schedules/${schedule}/${action}`,
    "POST",
    { scheduleId: schedule, idempotencyKey: key },
    undefined,
    true,
  );

export const toolCases = {
  get_workspace: read("/mcp/workspace"),
  get_mcp_capabilities: read("/mcp/info"),
  get_mcp_usage: read("/mcp/usage", { days: 7 }, { days: "7" }),
  list_actors: read(
    "/actors",
    { search: "maps", page: 2, readiness: "missing-tagged-build" },
    { q: "maps", page: "2", format: "page", readiness: "missing-tagged-build" },
  ),
  get_actor: read(`/actors/${actor}`, { apifyActorId: actor }),
  list_published_actors: read("/actors", {}, { status: "published", format: "page" }),
  list_maintenance_actors: read("/actors", {}, { status: "maintenance" }),
  list_deprecated_actors: read("/actors", {}, { status: "deprecated" }),
  list_unpublished_actors: read("/actors", {}, { status: "unpublished" }),
  list_publish_ready_actors: read("/actors", {}, { status: "publish-ready" }),
  sync_actors: write("/actors/sync", "POST"),
  list_notifications: read(
    "/notifications",
    { unreadOnly: true, source: "apify", type: "ACTOR" },
    { unread: "true", source: "apify", type: "ACTOR" },
  ),
  get_unread_notification_count: read("/notifications", {}, { unread: "true", limit: "1" }),
  mark_notification_read: write("/notifications/notification-1/read", "POST", {
    notificationId: "notification-1",
  }),
  mark_all_notifications_read: write("/notifications/read-all", "POST"),
  analyze_actor: write(
    "/actors/optimization/runs",
    "POST",
    { apifyActorId: actor },
    {
      actorIds: [actor],
      kind: "GENERATE_IMPROVEMENTS",
      fields: ["title", "description", "pricing"],
    },
  ),
  rewrite_actor_title_description: write(
    "/actors/optimization/runs",
    "POST",
    { apifyActorId: actor },
    { actorIds: [actor], kind: "REWRITE_COPY", fields: ["title", "description"] },
  ),
  rewrite_actor_listing: write(
    "/actors/optimization/runs",
    "POST",
    { apifyActorId: actor },
    { actorIds: [actor], kind: "GENERATE_IMPROVEMENTS", fields: ["title", "description"] },
  ),
  create_actor_optimization_run: write(
    "/actors/optimization/runs",
    "POST",
    { actorIds, fields: ["title"] },
    { actorIds, fields: ["title"], kind: "CUSTOM" },
  ),
  get_actor_optimization_run: read("/actors/optimization/runs/run-1", { runId: "run-1" }),
  apply_actor_changes: write(
    "/actors/optimization/runs/run-1/approve",
    "POST",
    { runId: "run-1", items: [{ resultId: "result-1", fields: ["title"] }], idempotencyKey: key },
    { items: [{ resultId: "result-1", fields: ["title"] }] },
    true,
  ),
  get_actor_change_status: read("/actors/optimization/runs/run-1", { runId: "run-1" }),
  get_pricing: read(`/actors/${actor}/pricing`, { apifyActorId: actor }),
  set_pricing: write(
    `/actors/${actor}/pricing`,
    "PUT",
    { apifyActorId: actor, pricing, reason: "Approved" },
    { pricing: { ...pricing, amount: null, currency: "USD" }, reason: "Approved" },
  ),
  recommend_pricing: read(`/actors/${actor}/pricing/recommendation`, { apifyActorId: actor }),
  get_pricing_history: read(
    `/actors/${actor}/pricing/history`,
    { apifyActorId: actor },
    { limit: "60" },
  ),
  search_actors: read("/keywords/search", { query: "maps" }, { q: "maps", limit: "20" }),
  keyword_competitors: read("/keywords/search", { keyword: "maps" }, { q: "maps", limit: "20" }),
  get_usage_costs: read(
    `/actors/${actor}/usage`,
    { apifyActorId: actor, days: 7, granularity: "month", mode: "cumulative" },
    { days: "7", granularity: "month", mode: "cumulative" },
  ),
  get_actor_performance: read(`/actors/${actor}/usage`, { apifyActorId: actor }, { days: "60" }),
  get_actor_revenue: read(
    "/actors/revenue",
    { apifyActorId: actor, limit: 7, granularity: "month", mode: "cumulative" },
    { apifyActorId: actor, granularity: "month", mode: "cumulative" },
  ),
  get_workspace_usage: read("/actors/usage", {}, { granularity: "day", mode: "absolute" }),
  get_workspace_revenue: read("/actors/revenue", {}, { granularity: "day", mode: "absolute" }),
  get_usage_history: read("/actors/usage-costs", {}, { granularity: "day", mode: "absolute" }),
  change_actor_store_status: write(
    "/bulk-publishing/actors/status",
    "PATCH",
    { actorIds, action: "mark_maintenance", idempotencyKey: key },
    { actorIds, underMaintenance: true },
    true,
  ),
  list_actor_status_operations: read(
    "/bulk-publishing/status-operations",
    {},
    { page: "1", limit: "20" },
  ),
  get_actor_status_operation: read("/bulk-publishing/status-operations/operation-1", {
    operationId: "operation-1",
  }),
  list_publishing_schedules: read("/bulk-publishing/schedules"),
  get_publishing_schedule: read(`/bulk-publishing/schedules/${schedule}`, { scheduleId: schedule }),
  create_publishing_schedule: write(
    "/bulk-publishing/schedules",
    "POST",
    { name: "Publish", actorIds, idempotencyKey: key },
    { name: "Publish", actorIds, cronExpr: "0 2 * * *", dailyLimit: 5, enabled: false },
    true,
  ),
  update_publishing_schedule: write(
    `/bulk-publishing/schedules/${schedule}`,
    "PATCH",
    { scheduleId: schedule, name: "Updated", idempotencyKey: key },
    { name: "Updated" },
    true,
  ),
  add_actors_to_publishing_schedule: write(
    `/bulk-publishing/schedules/${schedule}/actors/add`,
    "POST",
    { scheduleId: schedule, actorIds, idempotencyKey: key },
    { actorIds },
    true,
  ),
  remove_actors_from_publishing_schedule: write(
    `/bulk-publishing/schedules/${schedule}/actors/remove`,
    "POST",
    { scheduleId: schedule, actorIds, idempotencyKey: key },
    { actorIds },
    true,
  ),
  pause_publishing_schedule: scheduleAction("pause"),
  resume_publishing_schedule: scheduleAction("resume"),
  run_publishing_schedule: scheduleAction("run"),
  list_publishing_runs: read(`/bulk-publishing/schedules/${schedule}/runs`, {
    scheduleId: schedule,
  }),
  get_publishing_run: read(`/bulk-publishing/schedules/${schedule}/runs/run-1`, {
    scheduleId: schedule,
    runId: "run-1",
  }),
  requeue_publishing_actor: write(
    `/bulk-publishing/schedules/${schedule}/actors/actor-1/retry`,
    "POST",
    { scheduleId: schedule, actorId: "actor-1", idempotencyKey: key },
    undefined,
    true,
  ),
  delete_publishing_schedule: write(
    `/bulk-publishing/schedules/${schedule}`,
    "DELETE",
    { scheduleId: schedule, confirm: true },
  ),
  recheck_optimization_result: write(
    "/actors/optimization/results/result-1/recheck",
    "POST",
    { resultId: "result-1" },
  ),
  list_logo_recommendations: read(
    "/actors/logo-recommendations",
    { page: 2 },
    { status: "PENDING", page: "2", limit: "50" },
  ),
  apply_logo_recommendation: write("/actors/logo-recommendations/logo-1/apply", "POST", {
    recommendationId: "logo-1",
  }),
  dismiss_logo_recommendation: write("/actors/logo-recommendations/logo-1/dismiss", "POST", {
    recommendationId: "logo-1",
  }),
  list_keyword_watches: read("/keywords/watchlist"),
  add_keyword_watch: write(
    "/keywords/watchlist",
    "POST",
    { keyword: "maps scraper" },
    { keyword: "maps scraper" },
  ),
  remove_keyword_watch: write("/keywords/watchlist/watch-1", "DELETE", { watchId: "watch-1" }),
  get_actor_snapshots: read(`/actors/${actor}/snapshots`, { apifyActorId: actor }),
  compare_actor_snapshots: read(`/actors/${actor}/snapshots`, { apifyActorId: actor }),
  list_actor_runs: read("/actors/by-id/actor-internal", { apifyActorId: actor }),
  get_actor_run: read(
    "/actors/by-id/actor-internal/runs/run-1",
    { apifyActorId: actor, runId: "run-1", section: "logs" },
    { section: "logs" },
  ),
  get_profitability: read(
    "/intelligence/profitability",
    { from: "2026-01-01", to: "2026-01-31", actorId: "actor-1" },
    { from: "2026-01-01", to: "2026-01-31", actor: "actor-1" },
  ),
  list_actor_costs: read("/intelligence/costs", { page: 3 }, { page: "3" }),
  get_earnings_estimate: read("/intelligence/earnings"),
  list_store_watches: read("/intelligence/watches"),
  add_store_watch: write(
    "/intelligence/watches",
    "POST",
    { storeActorId: "store-1" },
    { storeActorId: "store-1" },
  ),
  remove_store_watch: write("/intelligence/watches/watch-1", "DELETE", { watchId: "watch-1" }),
  sync_financial_data: write("/actors/revenue/account-refresh", "POST", { report: "revenue" }),
  get_background_job: read("/actors/refresh/job-1", { kind: "actor_refresh", jobId: "job-1" }),
  bulk_apply_logo_recommendations: write(
    "/actors/logo-recommendations/batches",
    "POST",
    { recommendationIds: ["logo-1", "logo-2"] },
    { ids: ["logo-1", "logo-2"] },
  ),
  bulk_dismiss_logo_recommendations: write(
    "/actors/logo-recommendations/dismiss",
    "POST",
    { recommendationIds: ["logo-1"] },
    { ids: ["logo-1"] },
  ),
  get_logo_apply_batch: read("/actors/logo-recommendations/batches/batch-1", {
    batchId: "batch-1",
  }),
  stop_logo_apply_batch: write("/actors/logo-recommendations/batches/batch-1/stop", "POST", {
    batchId: "batch-1",
  }),
  update_actor_copy: write(
    `/actors/${actor}/copy`,
    "PUT",
    { apifyActorId: actor, title: "Google Maps Scraper", seoTitle: "Maps Scraper" },
    { title: "Google Maps Scraper", seoTitle: "Maps Scraper" },
  ),
  get_actor_analytics: read(
    `/actors/${actor}/analytics`,
    { apifyActorId: actor, month: "2026-11" },
    { month: "2026-11-01" },
  ),
  submit_actor_category_feedback: write(
    `/actors/${actor}/categories/feedback`,
    "POST",
    { apifyActorId: actor, details: "This Actor scrapes maps, not social media." },
    { details: "This Actor scrapes maps, not social media." },
  ),
  list_actor_optimization_runs: read(
    "/actors/optimization/runs",
    { page: 2, kind: "REWRITE_COPY" },
    { page: "2", limit: "20", kind: "REWRITE_COPY" },
  ),
  get_actor_optimization_summary: read(
    "/actors/optimization/summary",
    { actorIds: [actor, "actor-2"] },
    { actorIds: "actor-internal,actor-2" },
  ),
  update_store_watch: write(
    "/intelligence/watches/watch-1",
    "PATCH",
    { watchId: "watch-1", alertsEnabled: false },
    { alertsEnabled: false },
  ),
  add_actor_cost: write(
    "/intelligence/actors/actor-internal/costs",
    "POST",
    { actorId: actor, source: "Proxy bill", amountUsd: 12.5, eventId: "invoice-7" },
    { source: "Proxy bill", amountUsd: 12.5, eventId: "invoice-7" },
  ),
  delete_actor_cost: write("/intelligence/costs/cost-1", "DELETE", {
    costId: "cost-1",
    confirm: true,
  }),
};

export function apiFixture(path) {
  if (path === "/mcp/info")
    return {
      name: "actorconsole-mcp",
      version: "0.2.0",
      transport: "test",
      actorScope: "all",
      permissions: ["actors:read", "pricing:read", "usage:read"],
      tools: Object.keys(toolCases),
      resources: [],
      prompts: [],
    };
  if (path === "/actors/revenue")
    return {
      filters: {},
      report: { points: [{ revenueUsd: 7 }] },
      revenue: {
        actors: [{ apifyActorId: actor, revenueUsd: 7 }],
        daily: [],
        coverage: {},
        syncedAt: null,
        ledgerTruncated: false,
      },
    };
  if (path === "/actors") return [];
  if (path === `/actors/${actor}`) return { actor: { id: "actor-internal" } };
  if (path === `/actors/${actor}/snapshots`)
    return [
      { id: "snap-2", capturedAt: "2026-02-01T00:00:00Z", title: "New", description: "Same" },
      { id: "snap-1", capturedAt: "2026-01-01T00:00:00Z", title: "Old", description: "Same" },
    ];
  if (path === "/actors/by-id/actor-internal") return { runSnapshots: [] };
  if (path === "/keywords/search") return [{ id: "public-actor" }];
  if (path === "/notifications") return { items: [], unread: 3, sources: {} };
  if (path === "/actors/logo-recommendations/batches/active") return { batch: null };
  if (path === "/actors/optimization/summary") return [];
  return { id: "fixture", runId: "run-1", queued: 1, ok: true };
}
