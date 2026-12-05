// Route templates prevent user-provided path segments from reaching GA.
// Update this list when adding a page; unknown paths are grouped as /_.
const routes = [
  "/",
  "/about",
  "/actors/compare",
  "/admin",
  "/admin/actors",
  "/admin/ai-providers",
  "/admin/analytics",
  "/admin/announcements",
  "/admin/audit-log",
  "/admin/blog",
  "/admin/blog/new",
  "/admin/changelog",
  "/admin/email-log",
  "/admin/errors",
  "/admin/faq-admin",
  "/admin/feature-flags",
  "/admin/incidents",
  "/admin/integrations",
  "/admin/newsletter",
  "/admin/payment-gateways",
  "/admin/payments",
  "/admin/plan-features",
  "/admin/policies",
  "/admin/subscriptions",
  "/admin/support",
  "/admin/usage",
  "/admin/usage-costs",
  "/admin/users",
  "/admin/webhooks",
  "/admin/website-logos",
  "/blog",
  "/builders",
  "/builders/compare",
  "/changelog",
  "/chrome-extension",
  "/chrome-extension/privacy",
  "/contact",
  "/dashboard",
  "/dashboard/account",
  "/dashboard/activity",
  "/dashboard/actors",
  "/dashboard/actors/improvements",
  "/dashboard/api-keys",
  "/dashboard/apify",
  "/dashboard/billing",
  "/dashboard/billing/history",
  "/dashboard/costs",
  "/dashboard/data-export",
  "/dashboard/default",
  "/dashboard/default/publishing",
  "/dashboard/forbidden",
  "/dashboard/keywords",
  "/dashboard/keywords/compare",
  "/dashboard/mcp",
  "/dashboard/notification-preferences",
  "/dashboard/notifications",
  "/dashboard/onboarding",
  "/dashboard/profile",
  "/dashboard/profitability",
  "/dashboard/publishing",
  "/dashboard/publishing/schedules",
  "/dashboard/publishing/schedules/new",
  "/dashboard/research",
  "/dashboard/revenue",
  "/dashboard/settings",
  "/dashboard/settings/account",
  "/dashboard/settings/api-keys",
  "/dashboard/settings/billing",
  "/dashboard/settings/billing/history",
  "/dashboard/settings/export",
  "/dashboard/settings/notifications",
  "/dashboard/settings/profile",
  "/dashboard/support",
  "/dashboard/support/new",
  "/dashboard/tools/pricing",
  "/dashboard/tools/seo",
  "/dashboard/upgrade",
  "/dashboard/usage",
  "/dashboard/usage-costs",
  "/dashboard/watchlist",
  "/docs",
  "/extension/pair",
  "/faq",
  "/features",
  "/forbidden",
  "/forgot-password",
  "/login",
  "/mimic-ended",
  "/newsletter/unsubscribe",
  "/pricing",
  "/research",
  "/signup",
  "/signup/verify",
  "/signup/verify-email",
  "/status",
  "/tools",
  "/tools/pricing",
  "/tools/seo",
  "/actors/compare/[...selection]",
  "/admin/actors/[id]",
  "/admin/audit-log/[id]",
  "/admin/blog/[id]",
  "/admin/errors/[id]",
  "/admin/incidents/[id]",
  "/admin/integrations/[key]",
  "/admin/policies/[slug]",
  "/admin/policies/[slug]/new",
  "/admin/subscriptions/[id]",
  "/admin/support/[id]",
  "/admin/users/[id]",
  "/admin/webhooks/[id]",
  "/blog/[slug]",
  "/builders/[username]",
  "/builders/compare/[...selection]",
  "/changelog/[slug]",
  "/dashboard/actors/[id]",
  "/dashboard/actors/optimization/[runId]",
  "/dashboard/keywords/compare/[...selection]",
  "/dashboard/notifications/[id]",
  "/dashboard/support/[id]",
  "/docs/[slug]",
  "/legal/[slug]",
  "/admin/users/[id]/workspaces/[workspaceId]",
  "/builders/[username]/actors/[actorName]",
  "/dashboard/actors/[id]/runs/[runId]",
];

export function analyticsPath(pathname: string): string {
  const parts = pathname.split(/[?#]/, 1)[0].split("/").filter(Boolean);
  for (const route of routes) {
    const template = route.split("/").filter(Boolean);
    const result: string[] = [];
    let index = 0;
    for (const part of template) {
      if (part.startsWith("[...")) {
        if (index >= parts.length) break;
        result.push("_");
        index = parts.length;
      } else if (
        index >= parts.length ||
        (!part.startsWith("[") && part !== parts[index])
      ) {
        break;
      } else {
        result.push(part.startsWith("[") ? "_" : part);
        index++;
      }
    }
    if (result.length === template.length && index === parts.length)
      return "/" + result.join("/");
  }
  return "/_";
}

export function analyticsPageContext(pathname: string, origin: string) {
  const path = analyticsPath(pathname);
  const section = path.split("/")[1];
  const group =
    section === "dashboard" || section === "admin"
      ? section
      : ["login", "signup", "forgot-password"].includes(section)
        ? "auth"
        : "marketing";
  return {
    page_path: path,
    page_location: `${origin}${path}`,
    page_referrer: "",
    page_title: "ActorConsole",
    page_group: group,
  };
}
