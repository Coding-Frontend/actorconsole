import { AppError } from "../middleware/error.js";

/**
 * Capability checks for Apify clients.
 *
 * Lightweight test doubles sometimes omit the capability methods; treat those
 * as capable so existing route mocks keep representing a full connection while
 * real clients always report their actual token/console state.
 */
export function hasApiCapability(client: unknown): boolean {
  const value = client as { hasApiToken?: () => boolean } | null | undefined;
  return Boolean(value && (typeof value.hasApiToken === "function" ? value.hasApiToken() : true));
}

export function hasConsoleCapability(client: unknown): boolean {
  const value = client as { hasConsoleAuth?: () => boolean } | null | undefined;
  return Boolean(
    value && (typeof value.hasConsoleAuth === "function" ? value.hasConsoleAuth() : true),
  );
}

export const APIFY_API_KEY_REQUIRED_MESSAGE =
  "Add an Apify API key to perform this action. Console credentials cannot replace the API key for Apify API operations.";
export const APIFY_CONSOLE_REQUIRED_MESSAGE =
  "Connect Apify Console to perform this action. Add a Console browser session or UI token in Apify connection.";

export function requireApiCapability(client: unknown, message = APIFY_API_KEY_REQUIRED_MESSAGE) {
  if (!hasApiCapability(client)) {
    throw new AppError("apify_api_key_required", message, 409, { link: "/dashboard/apify" });
  }
}

export function requireConsoleCapability(
  client: unknown,
  message = APIFY_CONSOLE_REQUIRED_MESSAGE,
) {
  if (!hasConsoleCapability(client)) {
    throw new AppError("apify_console_required", message, 409, { link: "/dashboard/apify" });
  }
}
