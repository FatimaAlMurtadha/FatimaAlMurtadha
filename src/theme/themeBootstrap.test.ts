import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_DESIGN, DESIGN_STORAGE_KEY, DESIGNS } from "./design";
import { THEME_STORAGE_KEY, THEMES } from "./theme";

/**
 * index.html contains a small inline script that applies the theme and design before
 * React loads (to avoid a flash). It cannot import from src/, so this test
 * guards against the two drifting apart.
 */
describe("index.html theme and design bootstrap script", () => {
  const html = readFileSync(join(process.cwd(), "index.html"), "utf8");

  it("reads the same localStorage key as the theme module", () => {
    expect(html).toContain(`localStorage.getItem("${THEME_STORAGE_KEY}")`);
  });

  it("accepts exactly the themes the app defines", () => {
    const validityCheck = THEMES.map((theme) => `theme !== "${theme}"`).join(" && ");
    expect(html).toContain(`if (${validityCheck})`);
  });

  it("reads the same localStorage key as the design module", () => {
    expect(html).toContain(`localStorage.getItem("${DESIGN_STORAGE_KEY}")`);
  });

  it("accepts exactly the designs the app defines, falling back to the default", () => {
    const validityCheck = DESIGNS.map((design) => `design !== "${design}"`).join(" && ");
    expect(html).toContain(`if (${validityCheck}) {\n          design = "${DEFAULT_DESIGN}";`);
  });
});
