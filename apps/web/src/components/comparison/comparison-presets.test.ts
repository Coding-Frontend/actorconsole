import { describe, expect, it } from "vitest";
import { COMPARISON_PRESETS } from "./comparison-presets";
import { comparisonPath, parseComparisonPath } from "./comparison-paths";

describe("comparison presets", () => {
  it.each(["actor", "builder"] as const)("every %s preset builds a valid comparison URL", (kind) => {
    for (const preset of COMPARISON_PRESETS[kind]) {
      expect(preset.ids.length, preset.label).toBeGreaterThanOrEqual(2);
      const path = comparisonPath(kind, preset.ids);
      const segments = path.split("/").slice(3).map(decodeURIComponent);
      expect(parseComparisonPath(kind, segments), preset.label).toEqual(preset.ids);
    }
  });
});
