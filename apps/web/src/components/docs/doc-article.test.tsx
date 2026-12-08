import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { findDocGuide } from "@/lib/documentation";
import { DocArticle } from "./doc-article";

vi.mock("@/components/chrome-extension-link", () => ({ ChromeExtensionLink: () => null }));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("concise documentation articles", () => {
  it("keeps the full MCP reference closed until requested", () => {
    const { container } = render(<DocArticle guide={findDocGuide("mcp-tools")!} />);
    expect((container.querySelector("#tool-reference") as HTMLDetailsElement).open).toBe(false);
    expect(screen.getByRole("heading", { name: "Steps" })).toBeDefined();
    expect(screen.getByText("list_actors", { selector: "td" })).toBeDefined();
  });

  it("reveals an advanced section when following its direct link", () => {
    window.history.replaceState(null, "", "/docs/pricing#events");
    const { container } = render(<DocArticle guide={findDocGuide("pricing")!} />);
    const section = container.querySelector("#events") as HTMLDetailsElement;
    expect(section.open).toBe(true);
    section.open = false;
    fireEvent(window, new Event("hashchange"));
    expect(section.open).toBe(true);
  });

  it("gives every comparison earnings topic an on-page destination", () => {
    render(<DocArticle guide={findDocGuide("comparison-earnings")!} />);
    const contents = screen.getByRole("navigation", { name: "On this page" });
    const links = within(contents).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#actor-estimates",
      "#builder-estimates",
      "#running-costs",
      "#coverage",
      "#pricing-models",
    ]);
    for (const link of links) {
      const section = document.getElementById(link.getAttribute("href")!.slice(1));
      expect(section?.querySelector("h2, summary")?.textContent).toBe(link.textContent);
    }
  });
});
