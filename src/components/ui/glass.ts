/**
 * The five qamariya glass colours (tokens --glass-*), in a fixed order so
 * every decorated thing cycles through them the same way.
 * Decoration only: never use these for text or behind text.
 */
export const GLASS_COLORS = ["ruby", "cobalt", "emerald", "amber", "teal"] as const;

export type GlassColor = (typeof GLASS_COLORS)[number];

/** CSS value for the glass colour at `index` (wraps around). */
export function glassVar(index: number): string {
  const name =
    GLASS_COLORS[((index % GLASS_COLORS.length) + GLASS_COLORS.length) % GLASS_COLORS.length];
  return `var(--glass-${name ?? "amber"})`;
}

/**
 * SVG path for one pane of a qamariya fanlight: the wedge `index` of `count`
 * in a half circle centred on (cx, cy) with radius r.
 */
export function fanlightPane(
  cx: number,
  cy: number,
  r: number,
  index: number,
  count: number,
): string {
  const start = Math.PI + (index * Math.PI) / count;
  const end = Math.PI + ((index + 1) * Math.PI) / count;
  const point = (angle: number) =>
    `${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`;
  return `M${cx} ${cy} L${point(start)} A${r} ${r} 0 0 1 ${point(end)} Z`;
}
