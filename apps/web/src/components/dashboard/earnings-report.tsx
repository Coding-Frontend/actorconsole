import { redirect } from "next/navigation";
import type { DefaultDashboardPayload } from "@actorconsole/shared/default-dashboard";
import { authenticatedServerFetch } from "@/lib/server-api";
import { redirectForApiErrorCode } from "@/lib/server-page-response";
import { Alert } from "@/components/ui/alert";
import { DefaultDashboard } from "./default-dashboard";

export async function EarningsReport({ query }: { query: string }) {
  let response: Response;
  try {
    response = await authenticatedServerFetch(
      `/account/default-dashboard${query ? `?${query}` : ""}`,
    );
  } catch {
    return <Alert tone="danger">Could not load earnings. Try again shortly.</Alert>;
  }
  const body = await response.json().catch(() => null);
  if (response.status === 409 && body?.error?.code === "default_unavailable") {
    redirect("/dashboard");
  }
  if (!response.ok) {
    const code = typeof body?.error?.code === "string" ? body.error.code : null;
    redirectForApiErrorCode(code);
    return (
      <Alert tone="danger">
        {typeof body?.error?.message === "string" ? body.error.message : "Could not load earnings"}
      </Alert>
    );
  }
  const data = body?.data as DefaultDashboardPayload | undefined;
  if (!data || !data.summary || !Array.isArray(data.daily) || !Array.isArray(data.workspaces)) {
    return <Alert tone="danger">Could not load earnings. The response was incomplete.</Alert>;
  }
  return <DefaultDashboard payload={data} />;
}
