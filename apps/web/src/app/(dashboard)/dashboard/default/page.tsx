import { Suspense } from "react";
import { DEFAULT_EARNINGS_DAYS } from "@actorconsole/shared/default-dashboard";
import { EarningsControls } from "@/components/dashboard/earnings-controls";
import { EarningsReport } from "@/components/dashboard/earnings-report";
import DefaultDashboardLoading from "./loading";

export default async function DefaultDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["from", "to"]) {
    if (typeof params[key] === "string") query.set(key, params[key]);
  }
  const now = Date.now();
  const from =
    query.get("from") ??
    new Date(now - (DEFAULT_EARNINGS_DAYS - 1) * 86_400_000).toISOString().slice(0, 10);
  const to = query.get("to") ?? new Date(now).toISOString().slice(0, 10);
  const range = query.toString();
  return (
    <div className="space-y-6">
      <EarningsControls key={`controls:${range}`} from={from} to={to} />
      <Suspense key={range} fallback={<DefaultDashboardLoading />}>
        <EarningsReport query={range} />
      </Suspense>
    </div>
  );
}
