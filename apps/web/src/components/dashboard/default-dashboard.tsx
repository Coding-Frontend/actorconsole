"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { DefaultDashboardPayload } from "@actorconsole/shared/default-dashboard";
import { WORKSPACE_CHANGED_EVENT } from "@/components/dashboard/onboarding-gate";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API_BASE_URL } from "@/lib/api-base";
import { navigateInApp } from "@/lib/client-navigation";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const amount = (value: number | null) => (value === null ? "—" : money.format(value));

const EarningsChart = dynamic(() => import("./earnings-chart"), {
  ssr: false,
  loading: () => <Skeleton className="h-80 w-full" />,
});

export function DefaultDashboard({ payload }: { payload: DefaultDashboardPayload }) {
  const [error, setError] = useState<string | null>(null);
  const [pendingWorkspace, setPendingWorkspace] = useState<string | null>(null);
  const metrics = [
    {
      label: "Total earnings",
      value: payload.summary.earningsUsd,
      detail: "Revenue minus usage costs on days with both values",
    },
    {
      label: "Revenue",
      value: payload.summary.revenueUsd,
      detail: "Creator revenue in the selected range",
    },
    {
      label: "Usage cost",
      value: payload.summary.usageCostUsd,
      detail: "Apify usage in the selected range",
    },
    {
      label: "Current billing revenue",
      value: payload.currentBillingRevenueUsd,
      detail: `${payload.billingMonth} · ${payload.billingWorkspacesCovered} of ${payload.workspaces.length} workspaces reporting`,
    },
  ];

  async function openWorkspace(id: string) {
    if (pendingWorkspace) return;
    setPendingWorkspace(id);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/account/business-profiles/${id}/select`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Workspace switch failed");
      window.dispatchEvent(new Event(WORKSPACE_CHANGED_EVENT));
      navigateInApp("/dashboard");
    } catch {
      setError("Could not open the workspace. Try again.");
    } finally {
      setPendingWorkspace(null);
    }
  }

  return (
    <div className="space-y-6">
      {error && <Alert tone="danger">{error}</Alert>}
      {payload.partial && (
        <Alert tone="warning">
          Some workspaces have incomplete financial data. Totals include available records; missing
          values appear as —. Open a workspace to sync its reporting.
        </Alert>
      )}
      <div data-dashboard-data="earnings" data-workspace-count={payload.workspaces.length} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardContent className="p-4 sm:p-5">
              <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">
                {amount(metric.value)}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{metric.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <EarningsChart daily={payload.daily} />
      <Card className="[contain-intrinsic-size:auto_360px] [content-visibility:auto]">
        <CardHeader>
          <CardTitle>Workspace earnings</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Earnings by workspace for the selected date range</caption>
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-3 text-left">
                  Workspace
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Revenue
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Usage cost
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Total earnings
                </th>
                <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                  Current billing revenue
                </th>
                <th scope="col" className="px-3 py-3">
                  <span className="sr-only">Open workspace</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {payload.workspaces.map((workspace) => (
                <tr key={workspace.id} className="border-b border-border last:border-0">
                  <th scope="row" className="min-w-40 px-3 py-3 text-left font-medium">
                    {workspace.name}
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                      {workspace.partial ? "Incomplete data" : "Reporting available"}
                      {workspace.syncedAt &&
                        ` · Synced ${new Date(workspace.syncedAt).toLocaleString("en-US", { timeZone: "UTC", timeZoneName: "short" })}`}
                    </span>
                  </th>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(workspace.revenueUsd)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(workspace.usageCostUsd)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(workspace.earningsUsd)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(workspace.currentBillingRevenueUsd)}
                  </td>
                  <td className="px-3 py-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={pendingWorkspace !== null}
                      aria-label={`Open ${workspace.name}`}
                      onClick={() => void openWorkspace(workspace.id)}
                    >
                      {pendingWorkspace === workspace.id ? "Opening…" : "Open"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <Card className="[contain-intrinsic-size:auto_520px] [content-visibility:auto]">
        <CardHeader>
          <CardTitle>Earnings by day</CardTitle>
          <p className="text-xs text-muted-foreground">
            {payload.summary.runs.toLocaleString("en-US")} runs in the selected range. — means no
            reported value.
          </p>
        </CardHeader>
        <CardContent className="max-h-[480px] overflow-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">
              Daily earnings across all workspaces, newest first
            </caption>
            <thead className="border-b border-border text-xs text-muted-foreground">
              <tr>
                {[
                  "Date (UTC)",
                  "Revenue",
                  "Usage cost",
                  "Total earnings",
                  "Runs",
                  "Workspaces reporting",
                ].map((label, index) => (
                  <th
                    scope="col"
                    key={label}
                    className={`whitespace-nowrap px-3 py-3 ${index === 0 ? "text-left" : "text-right"}`}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...payload.daily].reverse().map((row) => (
                <tr key={row.date} className="border-b border-border last:border-0">
                  <th scope="row" className="whitespace-nowrap px-3 py-3 text-left font-normal">
                    {row.date}
                  </th>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(row.revenueUsd)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(row.usageCostUsd)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    {amount(row.earningsUsd)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {row.runs.toLocaleString("en-US")}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {row.workspacesCovered} / {payload.workspaces.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
