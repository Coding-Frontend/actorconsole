import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { featureMeta } from "@/components/marketing/features/features-meta";
import { WorkflowStages } from "./workflow-stages";

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query.includes("reduce"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const selected = () => screen.getByRole("tab", { selected: true });

describe("home workflow stages", () => {
  it("keeps every feature in the page while showing one stage", () => {
    stubReducedMotion(true);
    const { container } = render(<WorkflowStages />);
    for (const feature of featureMeta) expect(container.textContent).toContain(feature.body);
    expect(screen.getAllByRole("tab")).toHaveLength(4);
    expect(selected().textContent).toContain("Research");
  });

  it("advances on its own and stops once the visitor picks a stage", () => {
    vi.useFakeTimers();
    stubReducedMotion(false);
    render(<WorkflowStages />);
    act(() => void vi.advanceTimersByTime(7000));
    expect(selected().textContent).toContain("Improve");

    fireEvent.mouseDown(screen.getByRole("tab", { name: /Measure/ }));
    expect(selected().textContent).toContain("Measure");
    act(() => void vi.advanceTimersByTime(21000));
    expect(selected().textContent).toContain("Measure");
    expect(screen.getByRole("button", { name: "Play the walkthrough" })).toBeTruthy();
  });

  it("never advances for visitors who prefer reduced motion", () => {
    vi.useFakeTimers();
    stubReducedMotion(true);
    render(<WorkflowStages />);
    act(() => void vi.advanceTimersByTime(21000));
    expect(selected().textContent).toContain("Research");
  });
});
