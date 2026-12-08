export const dashboardTimingRoutes = [
  "/dashboard",
  "/dashboard/default",
  "/dashboard/default/publishing",
  "/dashboard/actors",
  "/dashboard/revenue",
  "/dashboard/costs",
  "/dashboard/usage",
  "/dashboard/profitability",
  "/dashboard/publishing",
  "/dashboard/keywords",
  "/dashboard/notifications",
  "/dashboard/apify",
  "/dashboard/profile",
  "/dashboard/security",
  "/dashboard/billing",
  "/dashboard/support",
  "/dashboard/mcp",
] as const;

export const dashboardTimingModes = ["direct", "sidebar"] as const;
export const dashboardTimingStages = ["shell", "heading", "data"] as const;
export const dashboardWorkspaceSizeBuckets = ["2-5", "6+"] as const;
export const DASHBOARD_TIMING_MAX_MS = 45_000;
