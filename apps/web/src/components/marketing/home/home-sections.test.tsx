import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { supportedAiTools } from "@/components/marketing/ai-tools";
import { findDocGuide } from "@/lib/documentation";
import { AgentMarquee } from "./agent-marquee";
import { HomeFaq } from "./home-faq";

afterEach(cleanup);

describe("agent marquee", () => {
  it("exposes each tool once; the looping copy is hidden and unfocusable", () => {
    const { container } = render(<AgentMarquee />);
    const lists = container.querySelectorAll("ul");
    expect(lists).toHaveLength(2);
    expect(lists[0].getAttribute("aria-hidden")).toBeNull();
    expect(lists[1].getAttribute("aria-hidden")).toBe("true");
    for (const link of within(lists[1] as HTMLElement).getAllByRole("link", { hidden: true })) {
      expect(link.getAttribute("tabindex")).toBe("-1");
    }
    expect(screen.getAllByRole("link")).toHaveLength(supportedAiTools.length);
  });

  it("sends every tool to a section that exists in the MCP configuration guide", () => {
    const sections = new Set(findDocGuide("mcp-config")?.sections?.map((section) => section.id));
    for (const tool of supportedAiTools) {
      const [path, anchor] = tool.setupHref.split("#");
      expect(path, tool.name).toBe("/docs/mcp-config");
      expect(sections.has(anchor), tool.name).toBe(true);
    }
  });
});

describe("home FAQ", () => {
  it("finds every chosen question in the product FAQ", () => {
    const { container } = render(<HomeFaq />);
    expect(container.querySelectorAll("details")).toHaveLength(5);
  });
});
