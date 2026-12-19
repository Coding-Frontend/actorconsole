import { beforeEach, describe, expect, it, vi } from "vitest";

const { redirect } = vi.hoisted(() => ({ redirect: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect }));

import {
  apiErrorCode,
  isTransientApiStatus,
  redirectForApiErrorCode,
} from "./server-page-response";

describe("server page API responses", () => {
  beforeEach(() => {
    redirect.mockReset();
    redirect.mockImplementation((url: string) => {
      throw new Error(`REDIRECT:${url}`);
    });
  });

  it("extracts structured error codes without consuming the response", async () => {
    const response = Response.json(
      { error: { code: "plan_usage_limit_exceeded" } },
      { status: 403 },
    );
    await expect(apiErrorCode(response)).resolves.toBe("plan_usage_limit_exceeded");
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "plan_usage_limit_exceeded" },
    });
  });

  it("returns null for non-JSON error responses", async () => {
    await expect(apiErrorCode(new Response("Bad gateway", { status: 502 }))).resolves.toBeNull();
  });

  it.each([
    ["workspace_required", "/dashboard/onboarding"],
    ["plan_usage_limit_exceeded", "/dashboard/upgrade"],
    ["apify_api_key_required", "/dashboard/apify"],
    ["apify_console_required", "/dashboard/apify"],
    ["apify_publishing_credentials_required", "/dashboard/apify"],
  ])("redirects %s to %s", (code, destination) => {
    expect(() => redirectForApiErrorCode(code)).toThrow(`REDIRECT:${destination}`);
  });

  it("leaves generic errors for the caller to render", () => {
    expect(() => redirectForApiErrorCode("rate_limited")).not.toThrow();
    expect(() => redirectForApiErrorCode(null)).not.toThrow();
  });

  it.each([408, 425, 429, 500, 502, 503, 504])("treats %i as transient", (status) => {
    expect(isTransientApiStatus(status)).toBe(true);
  });

  it.each([400, 401, 403, 404, 409, 422])("does not treat %i as transient", (status) => {
    expect(isTransientApiStatus(status)).toBe(false);
  });
});
