/**
 * Page sections in display order.
 *
 * This list drives the navigation menus and the active-section highlight.
 * Adding an id here makes TypeScript require a navigation label for it in
 * every locale (see `Messages["nav"]`).
 */
export const SECTION_IDS = [
  "hero",
  "about",
  "skills",
  "projects",
  "career",
  "documents",
  "contact",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];
