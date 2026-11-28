import "server-only";
import { SERVER_API_BASE_URL } from "@/lib/api-base";
import type { PublicActorDocumentationData } from "@/components/marketing/public-actor-documentation";

/**
 * Server-rendered README and schemas so crawlers see the Actor's real content.
 * The budget is short: on a slow or failed read the page still renders and the
 * browser falls back to loading the documentation itself.
 */
export async function getInitialActorDocumentation(
  username: string,
  actorName: string,
  timeoutMs = 4_000,
): Promise<PublicActorDocumentationData | null> {
  try {
    const response = await fetch(
      `${SERVER_API_BASE_URL}/public/builders/${encodeURIComponent(username)}/actors/${encodeURIComponent(actorName)}/documentation`,
      { signal: AbortSignal.timeout(timeoutMs), next: { revalidate: 3600 } },
    );
    if (!response.ok) return null;
    const body = (await response.json()) as PublicActorDocumentationData & { error?: string };
    return body && !body.error && "sourceUrl" in body ? body : null;
  } catch {
    return null;
  }
}
