import "server-only";
import { redirect } from "next/navigation";
import { WORKSPACE_UPGRADE_PATH } from "@actorconsole/shared";

const TRANSIENT_API_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

export function isTransientApiStatus(status: number): boolean {
  return TRANSIENT_API_STATUSES.has(status);
}

export async function apiErrorCode(response: Response): Promise<string | null> {
  try {
    const body = await response.clone().json();
    return typeof body?.error?.code === "string" ? body.error.code : null;
  } catch {
    return null;
  }
}

/** Send known account/workspace prerequisite errors to their recovery page. */
export function redirectForApiErrorCode(code: string | null | undefined): void {
  if (code === "workspace_required") redirect("/dashboard/onboarding");
  if (code === "plan_usage_limit_exceeded" || code === "plan_feature_unavailable") {
    redirect(WORKSPACE_UPGRADE_PATH);
  }
  if (
    code === "apify_api_key_required" ||
    code === "apify_console_required" ||
    code === "apify_publishing_credentials_required"
  ) {
    redirect("/dashboard/apify");
  }
}
