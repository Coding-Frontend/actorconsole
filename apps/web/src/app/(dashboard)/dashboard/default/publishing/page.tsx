import type { PublishingOverviewPayload } from "@actorconsole/shared/default-dashboard";
import { authenticatedServerFetch } from "@/lib/server-api";
import { redirectForApiErrorCode } from "@/lib/server-page-response";
import { Alert } from "@/components/ui/alert";
import { PublishingOverview } from "@/components/dashboard/publishing-overview";

export default async function PublishingOverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (typeof params.page === "string") query.set("page", params.page);
  let response: Response;
  try {
    response = await authenticatedServerFetch(
      `/account/publishing-overview${query.size ? `?${query}` : ""}`,
    );
  } catch {
    return (
      <Alert tone="danger">Could not load publishing overview. Try again shortly.</Alert>
    );
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const code = typeof body?.error?.code === "string" ? body.error.code : null;
    redirectForApiErrorCode(code);
    return (
      <Alert tone="danger">
        {typeof body?.error?.message === "string"
          ? body.error.message
          : "Could not load publishing overview"}
      </Alert>
    );
  }
  if (!body?.data || typeof body.data !== "object") {
    return (
      <Alert tone="danger">Could not load publishing overview. The response was incomplete.</Alert>
    );
  }
  return <PublishingOverview payload={body.data as PublishingOverviewPayload} />;
}
