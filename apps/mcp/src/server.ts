import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerActorTools } from "./tools/actors.js";
import { registerOptimizeTools } from "./tools/optimize.js";
import { registerPricingTools } from "./tools/pricing.js";
import { registerKeywordTools } from "./tools/keywords.js";
import { registerUsageTools } from "./tools/usage.js";
import { registerWorkspaceTools } from "./tools/workspace.js";
import { registerNotificationTools } from "./tools/notifications.js";
import { registerPublishingTools } from "./tools/publishing.js";
import { registerMonitoringTools } from "./tools/monitoring.js";
import { registerFinanceTools } from "./tools/finance.js";
import { MCP_TOOL_ANNOTATIONS, type McpToolName } from "@actorconsole/shared/mcp";
import { registerPrompts } from "./prompts.js";
import { registerResources } from "./resources.js";
import { version } from "../package.json";

/**
 * Build the ActorConsole MCP server. Each tool group is registered separately
 * so they can be evolved independently and tested in isolation.
 */
export async function createServer(): Promise<McpServer> {
  const server = new McpServer(
    {
      name: "actorconsole",
      version,
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
      instructions:
        "ActorConsole MCP manages the single workspace bound to this credential. " +
        "Inspect permissions with get_mcp_capabilities, discover Actors with list_actors, " +
        "create optimization proposals before applying changes, and create publishing " +
        "schedules paused unless the user explicitly requests activation. Never apply " +
        "or publish generated content without explicit approval.",
    },
  );

  annotateTools(server);

  registerActorTools(server);
  registerWorkspaceTools(server);
  registerNotificationTools(server);
  registerPublishingTools(server);
  registerOptimizeTools(server);
  registerPricingTools(server);
  registerKeywordTools(server);
  registerUsageTools(server);
  registerMonitoringTools(server);
  registerFinanceTools(server);
  registerResources(server);
  registerPrompts(server);

  return server;
}

/**
 * Attach the shared read-only/destructive/idempotent hints to every tool as it is
 * registered, so clients can auto-approve reads and warn before writes.
 */
function annotateTools(server: McpServer) {
  const register = server.tool.bind(server) as (...args: unknown[]) => unknown;
  (server as unknown as { tool: (...args: unknown[]) => unknown }).tool = (
    name: unknown,
    description: unknown,
    schema: unknown,
    callback: unknown,
  ) => {
    const annotations = MCP_TOOL_ANNOTATIONS[name as McpToolName];
    if (!annotations) throw new Error(`Tool ${String(name)} has no annotations in @actorconsole/shared`);
    return register(name, description, schema, { ...annotations }, callback);
  };
}
