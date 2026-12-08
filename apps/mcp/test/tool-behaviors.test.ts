import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createServer } from "../src/server.js";
import { apiFixture } from "./tool-cases.mjs";

const requests: Array<{ path: string; method: string; body?: unknown }> = [];
let respond: (path: string) => { status: number; body: unknown; headers?: Record<string, string> };
let client: Client;
let server: Awaited<ReturnType<typeof createServer>>;

beforeEach(async () => {
  requests.length = 0;
  respond = (path) => ({ status: 200, body: { ok: true, data: apiFixture(path) } });
  vi.stubEnv("ACTORCONSOLE_API_KEY", `al_${"a".repeat(64)}`);
  vi.stubEnv("API_BASE_URL", "https://api.actorconsole.test");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request, init: RequestInit = {}) => {
      const url = new URL(String(input));
      requests.push({
        path: url.pathname,
        method: init.method ?? "GET",
        body: init.body ? JSON.parse(String(init.body)) : undefined,
      });
      const { status, body, headers } = respond(url.pathname);
      return new Response(JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json", ...headers },
      });
    }),
  );
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  server = await createServer();
  client = new Client({ name: "behavior-test", version: "1.0.0" });
  await server.connect(serverTransport);
  await client.connect(clientTransport);
});

afterEach(async () => {
  await client.close();
  await server.close();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const text = (result: unknown) =>
  (result as { content: Array<{ text: string }> }).content[0]!.text;

describe("MCP tool behavior", () => {
  it("returns machine-readable errors with the missing permission", async () => {
    respond = (path) =>
      path === "/mcp/info"
        ? { status: 200, body: { ok: true, data: {} } }
        : {
            status: 403,
            body: {
              ok: false,
              error: {
                code: "api_key_capability_denied",
                message: "This MCP credential does not include the actors:sync permission",
              },
            },
          };
    const result = await client.callTool({ name: "sync_actors", arguments: {} });
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toMatchObject({
      error: { status: 403, code: "api_key_capability_denied", requiredCapability: "actors:sync" },
    });
    expect(text(result)).toContain("actors:sync");
  });

  it("surfaces Retry-After when rate limited", async () => {
    respond = (path) =>
      path === "/mcp/info"
        ? { status: 200, body: { ok: true, data: {} } }
        : {
            status: 429,
            body: { ok: false, error: { message: "Too many requests" } },
            headers: { "retry-after": "12" },
          };
    const result = await client.callTool({ name: "list_actors", arguments: {} });
    expect(result.structuredContent).toMatchObject({
      error: { status: 429, retryAfterSeconds: 12 },
    });
  });

  it("diffs the two newest snapshots and ignores bookkeeping fields", async () => {
    const result = await client.callTool({
      name: "compare_actor_snapshots",
      arguments: { apifyActorId: "owner~actor" },
    });
    expect(result.structuredContent).toMatchObject({
      from: { id: "snap-1" },
      to: { id: "snap-2" },
      changes: [{ field: "title", before: "Old", after: "New" }],
    });
  });

  it("explains when fewer than two snapshots exist", async () => {
    respond = (path) =>
      path.endsWith("/snapshots")
        ? { status: 200, body: { ok: true, data: [{ id: "only" }] } }
        : { status: 200, body: { ok: true, data: apiFixture(path) } };
    const result = await client.callTool({
      name: "compare_actor_snapshots",
      arguments: { apifyActorId: "owner~actor" },
    });
    expect(result.isError).toBe(true);
  });

  it("accepts username~name Actor IDs for publishing queues", async () => {
    await client.callTool({
      name: "add_actors_to_publishing_schedule",
      arguments: {
        scheduleId: "schedule-1",
        actorIds: ["owner~actor", "actor-2"],
        idempotencyKey: "mcp-contract-key",
      },
    });
    expect(requests.some((request) => request.path === "/actors/owner~actor")).toBe(true);
    expect(requests.at(-1)).toMatchObject({
      path: "/bulk-publishing/schedules/schedule-1/actors/add",
      body: { actorIds: ["actor-internal", "actor-2"] },
    });
  });

  it("refuses to delete a schedule without confirmation", async () => {
    const result = await client.callTool({
      name: "delete_publishing_schedule",
      arguments: { scheduleId: "schedule-1", confirm: false },
    });
    expect(result.isError).toBe(true);
    expect(requests.some((request) => request.method === "DELETE")).toBe(false);
  });

  it("merges pricing history into get_pricing on request", async () => {
    await client.callTool({
      name: "get_pricing",
      arguments: { apifyActorId: "owner~actor", includeHistory: true },
    });
    expect(requests.map((request) => request.path)).toEqual(
      expect.arrayContaining([
        "/actors/owner~actor/pricing",
        "/actors/owner~actor/pricing/history",
      ]),
    );
  });

  it("trims list_actors items to the requested fields", async () => {
    respond = (path) =>
      path === "/actors"
        ? {
            status: 200,
            body: {
              ok: true,
              data: {
                items: [{ apifyActorId: "a~b", title: "T", description: "long text" }],
                total: 1,
              },
            },
          }
        : { status: 200, body: { ok: true, data: apiFixture(path) } };
    const result = await client.callTool({
      name: "list_actors",
      arguments: { fields: ["apifyActorId"] },
    });
    expect(result.structuredContent).toMatchObject({
      items: [{ apifyActorId: "a~b" }],
      total: 1,
    });
    expect(JSON.stringify(result.structuredContent)).not.toContain("long text");
  });

  it("reports whether a background job has finished", async () => {
    respond = (path) =>
      path === "/actors/refresh/job-1"
        ? { status: 200, body: { ok: true, data: { state: "completed", result: { synced: 3 } } } }
        : { status: 200, body: { ok: true, data: apiFixture(path) } };
    const result = await client.callTool({
      name: "get_background_job",
      arguments: { kind: "actor_refresh", jobId: "job-1", waitSeconds: 5 },
    });
    expect(result.structuredContent).toMatchObject({ state: "completed", finished: true });
  });
});
