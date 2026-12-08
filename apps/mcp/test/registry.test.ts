import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import {
  MCP_PROMPT_CAPABILITIES,
  MCP_PROMPT_NAMES,
  MCP_RESOURCE_CAPABILITIES,
  MCP_RESOURCE_URIS,
  MCP_DEPRECATED_TOOLS,
  MCP_SERVER_VERSION,
  MCP_TOOL_ANNOTATIONS,
  MCP_TOOL_CAPABILITIES,
  MCP_TOOL_GROUPS,
  MCP_TOOL_INPUTS,
  MCP_TOOL_NAMES,
  MCP_TOOL_SUMMARIES,
} from "@actorconsole/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createServer } from "../src/server.js";
import { version } from "../package.json";

describe("MCP registry", () => {
  const closers: Array<() => Promise<void>> = [];

  afterEach(async () => {
    await Promise.all(closers.splice(0).map((close) => close()));
    vi.unstubAllGlobals();
    delete process.env.ACTORCONSOLE_API_KEY;
    delete process.env.API_BASE_URL;
  });

  it("keeps capability discovery synchronized with registered tools and prompts", async () => {
    process.env.ACTORCONSOLE_API_KEY = `al_${"a".repeat(64)}`;
    process.env.API_BASE_URL = "https://api.actorconsole.test";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const path = new URL(String(input)).pathname;
        return new Response(
          JSON.stringify({
            ok: true,
            data: path === "/actors" ? [] : {},
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }),
    );
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const server = await createServer();
    const client = new Client({ name: "actorconsole-test", version: "1.0.0" });
    closers.push(
      () => client.close(),
      () => server.close(),
    );
    await server.connect(serverTransport);
    await client.connect(clientTransport);

    const tools = await client.listTools();
    const prompts = await client.listPrompts();
    const resources = await client.listResources();
    const resourceTemplates = await client.listResourceTemplates();
    expect(tools.tools.map((tool) => tool.name).sort()).toEqual([...MCP_TOOL_NAMES].sort());
    expect(MCP_TOOL_GROUPS.flatMap((group) => [...group.tools]).sort()).toEqual(
      [...MCP_TOOL_NAMES].sort(),
    );
    expect(Object.keys(MCP_TOOL_SUMMARIES).sort()).toEqual([...MCP_TOOL_NAMES].sort());
    expect(Object.keys(MCP_TOOL_INPUTS).sort()).toEqual([...MCP_TOOL_NAMES].sort());
    expect(prompts.prompts.map((prompt) => prompt.name).sort()).toEqual(
      [...MCP_PROMPT_NAMES].sort(),
    );
    expect(
      [
        ...resources.resources.map((resource) => resource.uri),
        ...resourceTemplates.resourceTemplates.map((resource) => resource.uriTemplate),
      ].sort(),
    ).toEqual([...MCP_RESOURCE_URIS].sort());
    expect(
      MCP_TOOL_NAMES.filter((name) => name !== "get_mcp_capabilities").every(
        (name) => MCP_TOOL_CAPABILITIES[name],
      ),
    ).toBe(true);
    expect(Object.keys(MCP_RESOURCE_CAPABILITIES).sort()).toEqual([...MCP_RESOURCE_URIS].sort());
    expect(Object.keys(MCP_PROMPT_CAPABILITIES).sort()).toEqual([...MCP_PROMPT_NAMES].sort());

    // Every tool advertises hints derived from the shared registry.
    for (const tool of tools.tools) {
      const expected = MCP_TOOL_ANNOTATIONS[tool.name as keyof typeof MCP_TOOL_ANNOTATIONS];
      expect(tool.annotations, tool.name).toMatchObject(expected);
      if (expected.readOnlyHint) expect(expected.destructiveHint, tool.name).toBe(false);
    }
    for (const [name, replacement] of Object.entries(MCP_DEPRECATED_TOOLS)) {
      expect(MCP_TOOL_NAMES).toContain(name);
      expect(MCP_TOOL_SUMMARIES[name as keyof typeof MCP_TOOL_SUMMARIES]).toMatch(/^Deprecated:/);
      expect(replacement.length).toBeGreaterThan(0);
    }
  });

  it("keeps the advertised server version equal to the package version", () => {
    expect(MCP_SERVER_VERSION).toBe(version);
  });
});
