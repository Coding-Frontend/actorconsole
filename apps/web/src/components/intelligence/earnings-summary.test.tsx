import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EarningsBand, earningsMoney } from "./earnings-summary";

afterEach(cleanup);

describe("earnings formatting", () => {
  it("preserves currency precision and compact thresholds", () => {
    const values = [
      null,
      undefined,
      0,
      -0.005,
      0.000001,
      0.009999,
      0.01,
      999.99,
      1000,
      9999,
      10000,
      1_000_000,
    ];
    for (const compact of [false, true]) {
      for (const value of values) {
        const expected =
          value == null
            ? "Unavailable"
            : new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: value > 0 && value < 0.01 ? 6 : 2,
                ...(value >= (compact ? 1000 : 10000)
                  ? { notation: "compact" as const, maximumFractionDigits: 1 }
                  : {}),
              }).format(value);
        expect(earningsMoney(value, compact)).toBe(expected);
      }
    }
  });

  it("reuses formatters across a portfolio of Actor earnings", () => {
    const constructor = vi.spyOn(Intl, "NumberFormat");
    try {
      for (let actor = 0; actor < 24; actor++) {
        for (const value of [0.0001, 250, 10_000]) earningsMoney(value, true);
      }
      expect(constructor).not.toHaveBeenCalled();
    } finally {
      constructor.mockRestore();
    }
  });
});

describe("EarningsBand in lists", () => {
  it("leads with the central estimate and keeps the range on one line", () => {
    render(<EarningsBand value={{ lowUsd: 2300, centralUsd: 69600, highUsd: 1600000 }} compact />);
    const band = screen.getByLabelText("Estimated monthly creator revenue");
    expect(band.textContent).toContain("$69.6K");
    expect(band.textContent).toContain("Range $2.3K–$1.6M");
    expect(band.textContent).not.toContain("Low");
  });

  it("shows a dash and no range when there is no estimate", () => {
    render(<EarningsBand value={null} compact />);
    const band = screen.getByLabelText("Estimated monthly creator revenue");
    expect(band.textContent).toBe("Central estimate—");
  });

  it("keeps all three scenarios in the full view", () => {
    render(<EarningsBand value={{ lowUsd: 10, centralUsd: 30, highUsd: 70 }} />);
    expect(screen.getByText("Low")).toBeTruthy();
    expect(screen.getByText("Central")).toBeTruthy();
    expect(screen.getByText("High")).toBeTruthy();
  });
});
