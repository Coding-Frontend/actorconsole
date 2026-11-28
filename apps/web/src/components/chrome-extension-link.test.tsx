import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

async function renderLink(storeUrl: string, fallback?: "setup" | "notice") {
  vi.stubEnv("NEXT_PUBLIC_CHROME_EXTENSION_URL", storeUrl);
  vi.resetModules();
  const { ChromeExtensionLink } = await import("./chrome-extension-link");
  render(<ChromeExtensionLink fallback={fallback} />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("ChromeExtensionLink", () => {
  it("opens the Chrome Web Store listing when it is configured", async () => {
    const listing = "https://chromewebstore.google.com/detail/actorconsole/abc";
    await renderLink(listing, "notice");
    const link = screen.getByRole("link", { name: "Install Chrome extension" });
    expect(link.getAttribute("href")).toBe(listing);
  });

  it("links to the setup guide instead of a missing listing", async () => {
    await renderLink("");
    const link = screen.getByRole("link", { name: "Chrome extension setup" });
    expect(link.getAttribute("href")).toBe("/docs/chrome-extension");
    expect(screen.queryByRole("link", { name: "Install Chrome extension" })).toBeNull();
  });

  it("says the listing is unavailable on the setup guide itself", async () => {
    await renderLink("", "notice");
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText(/listing is not available yet/)).toBeDefined();
  });
});
