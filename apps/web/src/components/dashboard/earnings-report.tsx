import { redirect } from "next/navigation";
import type { DefaultDashboardPayload } from "@actorconsole/shared/default-dashboard";
import { authenticatedServerFetch } from "@/lib/server-api";
import { Alert } from "@/components/ui/alert";
import { DefaultDashboard } from "./default-dashboard";

export async function EarningsReport({ query }: { query: string }) {
  const response = await authenticatedServerFetch(
    `/account/default-dashboard${query ? `?${query}` : ""}`,
  );
  const body = await response.json();
  if (response.status === 409 && body.error?.code === "default_unavailable") redirect("/dashboard");
  if (!response.ok || !body.data) {
    return <Alert tone="danger">{body.error?.message ?? "Could not load earnings"}</Alert>;
  }
  return <DefaultDashboard payload={body.data as DefaultDashboardPayload} />;
}
