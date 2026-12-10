import { readPreference, writePreference } from "../lib/preferenceStorage";

/**
 * The site's two designs, both inspired by the qamariya windows of Sana'a.
 * Independent of light/dark: every design has both. Names map to
 * `[data-design="…"]` override blocks in `src/styles/tokens.css`; the
 * default design has no override block (its tokens are the base ones).
 *
 * - sanaa:    Old Sana'a — clay tower houses under a day/night sky.
 * - qamariya: Light through the glass — gypsum walls and coloured beams.
 */
export const DESIGNS = ["sanaa", "qamariya"] as const;

export type Design = (typeof DESIGNS)[number];

export const DEFAULT_DESIGN: Design = "sanaa";

/**
 * Also read by the inline script in `index.html`, which applies the design
 * before the first paint. Keep the two in sync (a test checks this).
 */
export const DESIGN_STORAGE_KEY = "design";

export function isDesign(value: unknown): value is Design {
  return DESIGNS.some((design) => design === value);
}

/** The visitor's choice, or the default design. */
export function readStoredDesign(): Design {
  const stored = readPreference(DESIGN_STORAGE_KEY);
  return isDesign(stored) ? stored : DEFAULT_DESIGN;
}

export function storeDesign(design: Design): void {
  writePreference(DESIGN_STORAGE_KEY, design);
}

export function applyDesignToDocument(design: Design): void {
  document.documentElement.dataset.design = design;
}
