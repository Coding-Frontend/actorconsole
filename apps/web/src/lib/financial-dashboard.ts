import type { UsageCostsPayload } from "@/components/dashboard/usage-costs-analytics";
import { redirectForApiErrorCode } from "@/lib/server-page-response";
import { authenticatedServerFetch } from "@/lib/server-api";

export type FinancialDashboardKind = "usage" | "costs" | "revenue";

export type FinancialDashboardResult =
  | { ok: true; payload: UsageCostsPayload }
  | { ok: false; status: number | null; message: string };

export function financialRetryHref(
  kind: FinancialDashboardKind,
  params: Record<string, string | string[] | undefined>,
) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value.trim()) query.set(key, value);
  }
  return `/dashboard/${kind}${query.size ? `?${query}` : ""}`;
}

export async function loadFinancialDashboard(
  kind: FinancialDashboardKind,
  params: Record<string, string | string[] | undefined>,
): Promise<FinancialDashboardResult> {
  const apiParams = new URLSearchParams();
  const copyParam = (source: string, target = source) => {
    const value = params[source];
    if (typeof value === "string" && value.trim()) apiParams.set(target, value);
  };

  copyParam("from");
  copyParam("to");
  copyParam("actors", "actorIds");
  copyParam("granularity");
  copyParam("mode");
  copyParam("compare");
  copyParam("day");
  copyParam("table");
  apiParams.set("format", "summary");

  let response: Response;
  try {
    response = await authenticatedServerFetch(
      `/actors/${kind}${apiParams.size ? `?${apiParams.toString()}` : ""}`,
    );
  } catch {
    return {
      ok: false,
      status: null,
      message: "The workspace service did not respond in time. Try loading this view again.",
    };
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const code = typeof body?.error?.code === "string" ? body.error.code : null;
    redirectForApiErrorCode(code);
    return {
      ok: false,
      status: response.status,
      message:
        typeof body?.error?.message === "string"
          ? body.error.message
          : `Could not load ${kind} analytics from the API`,
    };
  }
  const data = body?.data as UsageCostsPayload | undefined;
  if (!data) {
    return {
      ok: false,
      status: response.status,
      message: `Could not load ${kind} analytics from the API. The response was incomplete.`,
    };
  }

  // Focused financial endpoints expose metadata both at the envelope and data
  // level for backwards compatibility. Keep the client payload stable when a
  // legacy server only sends the top-level metadata.
  return { ok: true, payload: data.meta ? data : { ...data, meta: body.meta } };
}

export function financialLastSynchronizedAt(
  payload: UsageCostsPayload,
  kind: FinancialDashboardKind,
) {
  if (kind === "usage") return payload.latestSyncAt ?? null;
  if (kind === "revenue") {
    return payload.revenue?.syncedAt ?? payload.accountUsage?.syncedAt ?? null;
  }
  return payload.accountUsage?.syncedAt ?? payload.latestSyncAt ?? null;
}
