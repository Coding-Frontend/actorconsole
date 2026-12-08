import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { onErrorHandler } from "../../src/middleware/error.js";
import {
  requireActorApiKeyCapability,
  requireInteractiveOrMcpCapability,
} from "../../src/middleware/api-key-scope.js";

function intelligenceApp(session: Record<string, unknown>) {
  const app = new Hono();
  app.onError(onErrorHandler);
  app.use("*", async (c, next) => {
    c.set("session", session as never);
    await next();
  });
  app.use("/intelligence/*", requireInteractiveOrMcpCapability());
  app.all("/intelligence/*", (c) => c.json({ ok: true }));
  return app;
}

const key = (scopes: string[], actorIds: string[] = []) => ({
  authMethod: "api-key",
  apiKeyScopes: scopes,
  apiKeyActorIds: actorIds,
});

describe("workspace intelligence access", () => {
  it("keeps allowing interactive sessions", async () => {
    const app = intelligenceApp({ authMethod: "session" });
    expect((await app.request("/intelligence/costs/abc", { method: "DELETE" })).status).toBe(200);
  });

  it("serves reports to MCP credentials with usage:read only", async () => {
    const app = intelligenceApp(key(["mcp", "usage:read"]));
    expect((await app.request("/intelligence/profitability")).status).toBe(200);
    expect((await app.request("/intelligence/costs")).status).toBe(200);
    expect((await app.request("/intelligence/earnings")).status).toBe(200);
    expect((await intelligenceApp(key(["mcp", "actors:read"])).request("/intelligence/costs")).status).toBe(
      403,
    );
  });

  it("hides aggregate reports from Actor-restricted credentials", async () => {
    const app = intelligenceApp(key(["mcp", "usage:read"], ["owner~actor"]));
    expect((await app.request("/intelligence/profitability")).status).toBe(403);
  });

  it("maps Store watches to actors:read and actors:write", async () => {
    const reader = intelligenceApp(key(["mcp", "actors:read"]));
    expect((await reader.request("/intelligence/watches")).status).toBe(200);
    expect((await reader.request("/intelligence/watches", { method: "POST" })).status).toBe(403);
    const writer = intelligenceApp(key(["mcp", "actors:read", "actors:write"]));
    expect((await writer.request("/intelligence/watches/w1", { method: "DELETE" })).status).toBe(
      200,
    );
  });

  it("requires usage:write for expense writes", async () => {
    const without = intelligenceApp(key(["mcp", "usage:read", "actors:write"]));
    expect(
      (await without.request("/intelligence/actors/a1/costs", { method: "POST" })).status,
    ).toBe(403);
    expect((await without.request("/intelligence/costs/c1", { method: "DELETE" })).status).toBe(
      403,
    );
    const writer = intelligenceApp(key(["mcp", "usage:write"]));
    expect((await writer.request("/intelligence/actors/a1/costs", { method: "POST" })).status).toBe(
      200,
    );
    expect((await writer.request("/intelligence/costs/c1", { method: "DELETE" })).status).toBe(200);
  });

  it("keeps other intelligence writes and legacy keys interactive-only", async () => {
    const writer = intelligenceApp(key(["mcp", "usage:write"]));
    expect((await writer.request("/intelligence/costs", { method: "POST" })).status).toBe(403);
    expect((await intelligenceApp(key(["read", "write"])).request("/intelligence/costs")).status).toBe(
      403,
    );
    expect(
      (
        await intelligenceApp(key(["read", "write"])).request("/intelligence/actors/a1/costs", {
          method: "POST",
        })
      ).status,
    ).toBe(403);
  });
});

describe("financial refresh capability", () => {
  function actorsApp(scopes: string[]) {
    const app = new Hono();
    app.onError(onErrorHandler);
    app.use("*", async (c, next) => {
      c.set("session", key(scopes) as never);
      await next();
    });
    app.use("/actors/*", requireActorApiKeyCapability());
    app.all("/actors/*", (c) => c.json({ ok: true }));
    return app;
  }

  it("requires actors:sync to refresh usage, costs, or revenue", async () => {
    const app = actorsApp(["mcp", "usage:read"]);
    for (const path of ["/actors/usage/sync", "/actors/revenue/account-refresh"]) {
      expect((await app.request(path, { method: "POST" })).status).toBe(403);
    }
    expect((await app.request("/actors/usage")).status).toBe(200);
    expect(
      (await actorsApp(["mcp", "actors:sync"]).request("/actors/costs/sync", { method: "POST" }))
        .status,
    ).toBe(200);
  });
});
