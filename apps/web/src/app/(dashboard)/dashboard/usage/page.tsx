import { workspaceApifyRequiredPage } from "@/components/dashboard/workspace-apify-required-page";
import { DashboardUnavailablePanel } from "@/components/dashboard/dashboard-unavailable-panel";
import { FinancialAnalyticsPage } from "@/components/dashboard/financial-analytics-page";
import { UsageSyncButton } from "@/components/dashboard/usage-sync-button";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-workbench";
import {
  financialLastSynchronizedAt,
  financialRetryHref,
  loadFinancialDashboard,
} from "@/lib/financial-dashboard";

export default async function UsagePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const setup = await workspaceApifyRequiredPage("Usage");
  if (setup) return setup;
  const params = await searchParams;
  const result = await loadFinancialDashboard("usage", params);
  if (!result.ok) {
    return (
      <div className="space-y-6">
        <DashboardPageHeader
          context="Workspace analytics"
          title="Usage"
          description="Track Actor runs, outcomes, results, and active users without mixing in financial metrics."
          breadcrumbs={[{ label: "Operations" }, { label: "Usage" }]}
        />
        <DashboardUnavailablePanel
          title="Usage analytics are temporarily unavailable"
          description={result.message}
          retryHref={financialRetryHref("usage", params)}
        />
      </div>
    );
  }
  const payload = result.payload;
  const synchronizedAt = financialLastSynchronizedAt(payload, "usage");
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        context="Workspace analytics"
        title="Usage"
        description="Track Actor runs, outcomes, results, and active users without mixing in financial metrics."
        breadcrumbs={[{ label: "Operations" }, { label: "Usage" }]}
        status={
          <span className="text-muted-foreground font-mono text-[10px]">
            {synchronizedAt
              ? `Last synchronized ${new Date(synchronizedAt).toLocaleString("en-IN", { timeZone: "UTC", timeZoneName: "short" })}`
              : "Usage has not been synchronized yet."}
          </span>
        }
        primaryAction={<UsageSyncButton scope="usage" />}
      />
      <FinancialAnalyticsPage kind="usage" payload={payload} />
    </div>
  );
}
