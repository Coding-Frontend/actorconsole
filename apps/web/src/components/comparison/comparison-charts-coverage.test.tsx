import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MockChart } from "../../../test/chartjs-mock";
import { ComparisonCharts } from "./comparison-charts";
import type { PublicCompareItem } from "./public-comparison-items";

vi.mock("@/components/charts/chartjs-chart", async () => ({
  ChartJsChart: (await import("../charts/chartjs-renderer")).ChartJsRenderer,
}));
vi.mock("chart.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("chart.js")>()),
  Chart: (await import("../../../test/chartjs-mock")).MockChart,
}));

const items: PublicCompareItem[] = [
  {
    id: "first",
    kind: "builder",
    username: "first",
    title: "First builder",
    subtitle: "@first",
    window: 30,
    metrics: { actorCount: 2 },
    history: [
      { date: "2026-10-24", users: null, runs: 20, runsCoverage: { known: 1, total: 2 } },
      { date: "2026-10-25", users: null, runs: 0, runsCoverage: { known: 2, total: 2 } },
      { date: "2026-10-26", users: null, runs: null, runsCoverage: { known: 0, total: 2 } },
    ],
  },
  {
    id: "second",
    kind: "builder",
    username: "second",
    title: "Second builder",
    subtitle: "@second",
    window: 30,
    metrics: { actorCount: 3 },
    history: [
      { date: "2026-10-24", users: null, runs: 5, runsCoverage: { known: 3, total: 3 } },
      { date: "2026-10-25", users: null, runs: 25, runsCoverage: { known: 1, total: 3 } },
      { date: "2026-10-26", users: null, runs: 9, runsCoverage: { known: 3, total: 3 } },
    ],
  },
];

beforeEach(() => {
  MockChart.instances.length = 0;
});
afterEach(cleanup);

describe("comparison history coverage", () => {
  it("shows each builder’s coverage and marks only the partial observation in the tooltip", () => {
    render(<ComparisonCharts kind="builder" window={30} items={items} />);
    const canvas = screen.getByRole("img", { name: "Runs / 30d" });
    const chart = MockChart.instances.find((instance) => instance.canvas === canvas)!;
    const callbacks = chart.options.plugins!.tooltip!.callbacks!;
    const label = (dataIndex: number, datasetIndex: number) =>
      callbacks.label!.call({} as never, { dataIndex, datasetIndex } as never);

    expect(chart.data.datasets.map(({ label }) => label)).toEqual([
      "First builder",
      "Second builder",
    ]);
    expect(label(0, 0)).toEqual(["First builder (Partial): 20", "1/2 Actors counted"]);
    expect(label(0, 1)).toEqual(["Second builder: 5", "3/3 Actors counted"]);
    expect(label(1, 0)).toEqual(["First builder: 0", "2/2 Actors counted"]);
    expect(label(1, 1)).toEqual(["Second builder (Partial): 25", "1/3 Actors counted"]);
    expect(
      callbacks.afterBody!.call({} as never, [{ dataIndex: 2, datasetIndex: 1 }] as never),
    ).toEqual(["First builder: Unavailable", "0/2 Actors with data"]);

    fireEvent.focus(canvas);
    expect(
      screen.getByText(/First builder \(Partial\): 20\. 1\/2 Actors counted\. Second builder: 5/),
    ).toBeTruthy();
    fireEvent.keyDown(canvas, { key: "ArrowRight" });
    expect(
      screen.getByText(/First builder: 0\. 2\/2 Actors counted\. Second builder \(Partial\): 25/),
    ).toBeTruthy();
    const table = within(screen.getByRole("table", { name: "Runs / 30d daily observations" }));
    expect(table.getByText("0 · 2/2 Actors counted")).toBeTruthy();
    expect(table.getByText("25 (Partial) · 1/3 Actors counted")).toBeTruthy();
  });
});
