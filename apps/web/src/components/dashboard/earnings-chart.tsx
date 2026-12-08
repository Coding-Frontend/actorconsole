"use client";
import type { DefaultDashboardPayload } from "@actorconsole/shared/default-dashboard";
import { ChartJsChart } from "@/components/charts/chartjs-chart";
import { ChartFrame, type ChartSeriesDefinition } from "@/components/charts/chart-system";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const shortDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const series: ChartSeriesDefinition[] = [
  {
    key: "revenueUsd",
    label: "Revenue",
    color: "var(--color-signal-blue)",
    format: { unit: "currency" },
  },
  {
    key: "usageCostUsd",
    label: "Usage cost",
    color: "var(--color-signal-orange)",
    format: { unit: "currency" },
  },
  {
    key: "earningsUsd",
    label: "Total earnings",
    color: "hsl(var(--success))",
    format: { unit: "currency" },
  },
];

export default function EarningsChart({ daily }: { daily: DefaultDashboardPayload["daily"] }) {
  const hasHistory = daily.some((row) => row.revenueUsd !== null || row.usageCostUsd !== null);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily earnings</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartFrame
          ariaLabel="Earnings across all workspaces"
          series={series}
          status={hasHistory ? "ready" : "empty"}
          statusMessage="No financial history is available yet. Open a workspace and sync its reporting."
          options={{ allowDataLabels: false }}
        >
          {(state) => (
            <ChartJsChart
              ariaLabel="Earnings across all workspaces"
              data={daily}
              xKey="date"
              series={series}
              state={state}
              height={280}
              xLabelFormatter={shortDate}
              yAxis={{ formatValue: (value) => money.format(value) }}
            />
          )}
        </ChartFrame>
      </CardContent>
    </Card>
  );
}
