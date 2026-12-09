import { describe, expect, it } from "vitest";
import { fanlightPane, GLASS_COLORS, glassVar } from "./glass";

describe("qamariya glass helpers", () => {
  it("cycles through the five glass colours in a fixed order, wrapping both ways", () => {
    expect(GLASS_COLORS.map((_, index) => glassVar(index))).toEqual([
      "var(--glass-ruby)",
      "var(--glass-cobalt)",
      "var(--glass-emerald)",
      "var(--glass-amber)",
      "var(--glass-teal)",
    ]);
    expect(glassVar(5)).toBe("var(--glass-ruby)");
    expect(glassVar(-1)).toBe("var(--glass-teal)");
  });

  it("splits a fanlight into wedges that together span the half circle", () => {
    const panes = [0, 1, 2].map((index) => fanlightPane(10, 10, 10, index, 3));
    expect(panes[0]).toMatch(/^M10 10 L0\.00 10\.00 A10 10 0 0 1 /);
    expect(panes[2]).toMatch(/A10 10 0 0 1 20\.00 10\.00 Z$/);
  });
});
