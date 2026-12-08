import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuilderProfileChart } from "./builder-profile-chart";

vi.mock("./observed-metric-bar-chart", () => ({
  ObservedMetricBarChart: ({ label }: { label: string }) => <div>{label}</div>,
}));
vi.mock("./interactive-bar-chart", () => ({ InteractiveBarChart: () => null }));
afterEach(cleanup);

describe("builder user history units", () => {
  it("labels discovery dates separately from publication dates", () => {
    render(
      <BuilderProfileChart
        discoveries={[{ date: "2026-10-08", actors: 74 }]}
        trends={[]}
        window={30}
      />,
    );
    fireEvent.mouseDown(screen.getByRole("tab", { name: "New Actors" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(screen.getByText("Daily discoveries")).toBeTruthy();
    expect(screen.getByText("74")).toBeTruthy();
    expect(screen.getByText(/discovery date, not the publication date/)).toBeTruthy();
  });

  it("shows the portfolio history tabs and opens on active users", () => {
    render(<BuilderProfileChart trends={[]} window={30} />);
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Active users / 30d",
      "30-day runs",
      "New Actors",
    ]);
    expect(screen.getByRole("tab", { selected: true }).textContent).toBe("Active users / 30d");
  });

  it.each([7, 30, 90])("labels rolling user history explicitly in a %s-day view", (window) => {
    render(<BuilderProfileChart trends={[]} window={window} />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Active users / 30d" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(screen.getByRole("tabpanel").textContent).toContain("rolling 30-day user counts");
  });
});
