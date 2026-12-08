import { ActorConsoleApiError } from "./actorconsole-api.js";

/**
 * Format a tool result as an MCP-compliant response.
 */
export function textResult(text: string) {
  return {
    content: [{ type: "text" as const, text }],
  };
}

/** Plain objects also travel as `structuredContent` so clients need not re-parse the text. */
export function jsonResult(data: unknown) {
  const result = textResult(JSON.stringify(data, null, 2));
  if (data !== null && typeof data === "object" && !Array.isArray(data)) {
    return { ...result, structuredContent: data as Record<string, unknown> };
  }
  return result;
}

export interface McpErrorInfo {
  status?: number;
  code?: string;
  requiredCapability?: string;
  requiredPlan?: string;
  retryAfterSeconds?: number;
  message?: string;
}

/** Machine-readable reason derived from an ActorConsole API failure. */
export function describeApiError(error: unknown): McpErrorInfo | null {
  if (!(error instanceof ActorConsoleApiError)) return null;
  const info: McpErrorInfo = { status: error.status, message: error.message };
  if (error.code) info.code = error.code;
  const capability = /does not include the ([a-z]+:[a-z]+) permission/i.exec(error.message);
  if (capability) info.requiredCapability = capability[1];
  if (error.status === 403 && /\b(pro|upgrade|plan)\b/i.test(error.message)) {
    info.requiredPlan = "PRO";
  }
  if (error.status === 429 && error.retryAfterSeconds !== undefined) {
    info.retryAfterSeconds = error.retryAfterSeconds;
  }
  return info;
}

export function errorResult(message: string, details?: unknown) {
  const api = describeApiError(details);
  const detailMessage =
    details instanceof Error ? details.message : typeof details === "string" ? details : null;
  const safeDetails =
    process.env.NODE_ENV === "development" && detailMessage
      ? detailMessage
          .replace(/(bearer|token|password|secret|api[_-]?key)[=: ]+[^\s,;]+/gi, "$1=[redacted]")
          .replace(/[A-Za-z]:\[^\n]+|\/(?:home|Users|opt|app)\/[^\n]+/g, "[path redacted]")
          .slice(0, 500)
      : null;
  if (api) {
    // The API authors these messages for end users, so they are safe to relay.
    const hint = api.requiredCapability
      ? ` Ask a workspace owner to add the ${api.requiredCapability} permission to this credential.`
      : api.retryAfterSeconds !== undefined
        ? ` Retry in ${api.retryAfterSeconds} seconds.`
        : "";
    return {
      isError: true,
      content: [
        {
          type: "text" as const,
          text: `${message}: ${api.message ?? "request failed"} (HTTP ${api.status}${api.code ? `, ${api.code}` : ""}).${hint}`,
        },
      ],
      structuredContent: { error: { operation: message, ...api } } as Record<string, unknown>,
    };
  }
  const full = safeDetails ? `${message}\n\n${safeDetails}` : message;
  return {
    isError: true,
    content: [{ type: "text" as const, text: full }],
  };
}
