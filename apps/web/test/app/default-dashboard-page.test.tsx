import { beforeEach, describe, expect, it, vi } from "vitest";
const { request, redirect, headers } = vi.hoisted(() => ({
  request: vi.fn(), redirect: vi.fn(), headers: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server-api", () => ({ authenticatedServerFetch: request }));
vi.mock("next/headers", () => ({ headers }));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("@/components/dashboard/default-dashboard", () => ({ DefaultDashboard: () => null }));
import Page from "../../src/app/(dashboard)/dashboard/default/page";
import { EarningsReport } from "@/components/dashboard/earnings-report";
import { EarningsControls } from "@/components/dashboard/earnings-controls";
import { getServerWorkspaceAccess } from "@/lib/server-workspace-access";
import { WORKSPACE_ACCESS_HEADER } from "@actorconsole/shared/workspace-access";
import { Suspense } from "react";
describe("Default dashboard page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    redirect.mockImplementation(() => {
      throw new Error("redirect");
    });
  });
  it("leaves the workspace access request to the sidebar on account-wide pages", async () => {
    headers.mockResolvedValue(new Headers({ [WORKSPACE_ACCESS_HEADER]: "null" }));
    await expect(getServerWorkspaceAccess()).resolves.toBeNull();
    expect(request).not.toHaveBeenCalled();
  });
  it("loads only the account-wide endpoint with supported range filters", async () => {
    request.mockResolvedValue(Response.json({ ok: true, data: {} }));
    const page = await Page({
      searchParams: Promise.resolve({ from: "2026-10-01", to: "2026-10-08", actorIds: "other" }),
    });
    const [controls, boundary] = page.props.children;
    expect(controls.type).toBe(EarningsControls);
    expect(controls.props).toMatchObject({ from: "2026-10-01", to: "2026-10-08" });
    expect(boundary.type).toBe(Suspense);
    expect(boundary.props.children.type).toBe(EarningsReport);
    expect(request).not.toHaveBeenCalled();
    await EarningsReport(boundary.props.children.props);
    expect(request).toHaveBeenCalledWith(
      "/account/default-dashboard?from=2026-10-01&to=2026-10-08",
    );
  });
  it("returns to the real workspace overview when fewer than two workspaces remain", async () => {
    request.mockResolvedValue(
      Response.json({ error: { code: "default_unavailable" } }, { status: 409 }),
    );
    await expect(EarningsReport({ query: "" })).rejects.toThrow("redirect");
    expect(redirect).toHaveBeenCalledWith("/dashboard");
  });
  it("surfaces an API error without manufacturing zero totals", async () => {
    request.mockResolvedValue(
      Response.json({ error: { message: "Reporting unavailable" } }, { status: 503 }),
    );
    const feedback = await EarningsReport({ query: "" });
    expect(feedback.props.children).toBe("Reporting unavailable");
  });
});
