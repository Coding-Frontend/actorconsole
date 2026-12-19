import { afterEach, describe, expect, it, vi } from "vitest";

const { cookies, fetchServer } = vi.hoisted(() => ({
  cookies: vi.fn(),
  fetchServer: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies }));
vi.mock("./server-api", () => ({ authenticatedServerFetch: fetchServer }));

import { auth } from "./auth";

describe("auth", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("returns null without a session cookie", async () => {
    cookies.mockResolvedValue({
      get: () => undefined,
      toString: () => "",
    });
    await expect(auth()).resolves.toBeNull();
    expect(fetchServer).not.toHaveBeenCalled();
  });

  it("uses the retrying server fetch and forwards the session cookie", async () => {
    const session = { user: { id: "user-1", email: "builder@example.com" } };
    cookies.mockResolvedValue({
      get: (name: string) =>
        name === "authjs.session-token" ? { name, value: "session-token" } : undefined,
      toString: () => "authjs.session-token=session-token",
    });
    fetchServer.mockResolvedValue(Response.json(session));

    await expect(auth()).resolves.toEqual(session);
    expect(fetchServer).toHaveBeenCalledWith("/auth/session", {
      headers: { cookie: "authjs.session-token=session-token" },
    });
  });

  it("throws when the session endpoint remains unavailable", async () => {
    cookies.mockResolvedValue({
      get: () => ({ name: "authjs.session-token", value: "session-token" }),
      toString: () => "authjs.session-token=session-token",
    });
    fetchServer.mockResolvedValue(new Response(null, { status: 503 }));
    await expect(auth()).rejects.toThrow("Session API unavailable (503)");
  });
});
