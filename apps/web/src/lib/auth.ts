import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import type { WebSession } from "@actorconsole/shared/web-session";
import { authenticatedServerFetch } from "./server-api";

/** Request-scoped identity validated by the API, without frontend database access. */
export const auth = cache(async (): Promise<WebSession | null> => {
  const store = await cookies();
  if (!store.get("__Secure-authjs.session-token") && !store.get("authjs.session-token")) return null;
  const response = await authenticatedServerFetch("/auth/session", {
    headers: { cookie: store.toString() },
  });
  if (!response.ok) throw new Error(`Session API unavailable (${response.status})`);
  try {
    return (await response.json()) as WebSession;
  } catch {
    throw new Error("Session API returned an invalid response");
  }
});
