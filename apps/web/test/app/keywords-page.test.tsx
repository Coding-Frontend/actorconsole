import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { fetchServer } = vi.hoisted(() => ({ fetchServer: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server-api", () => ({ authenticatedServerFetch: fetchServer }));
vi.mock("@/components/dashboard/keyword-research", async () => {
  const React = await import("react");
  return {
    KeywordResearch: ({ actors }: { actors: Array<{ id: string }> }) =>
      React.createElement("p", null, `Keyword actors: ${actors.length}`),
  };
});

import KeywordsPage from "../../src/app/(dashboard)/dashboard/keywords/page";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Keyword research page", () => {
  it("loads lightweight workspace Actor options without the operational gate", async () => {
    fetchServer.mockResolvedValue(
      Response.json({
        ok: true,
        data: [{ id: "actor_1", actorName: "maps", username: "owner", title: "Maps" }],
      }),
    );
    render(await KeywordsPage());
    expect(fetchServer).toHaveBeenCalledWith("/account/actor-options");
    expect(screen.getByText("Keyword actors: 1")).toBeTruthy();
    expect(screen.queryByText(/Workspace Actor matching is temporarily unavailable/)).toBeNull();
  });

  it("still renders keyword research when the workspace Actor list fails", async () => {
    fetchServer.mockRejectedValue(new Error("offline"));
    render(await KeywordsPage());
    expect(screen.getByText("Keyword actors: 0")).toBeTruthy();
    expect(screen.getByText("Workspace Actor matching is temporarily unavailable")).toBeTruthy();
  });

  it("ignores malformed Actor option rows", async () => {
    fetchServer.mockResolvedValue(
      Response.json({ ok: true, data: [{ id: "actor_1", actorName: "maps" }, null, "bad"] }),
    );
    render(await KeywordsPage());
    expect(screen.getByText("Keyword actors: 0")).toBeTruthy();
  });
});
