/** Whether an Apify client can make API-token-authenticated requests. */
export function hasApiCapability(client: unknown): boolean {
  const value = client as { hasApiToken?: () => boolean } | null | undefined;
  return Boolean(value && (typeof value.hasApiToken === "function" ? value.hasApiToken() : true));
}
