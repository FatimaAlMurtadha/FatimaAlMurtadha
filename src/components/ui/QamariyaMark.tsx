import { fanlightPane, GLASS_COLORS, glassVar } from "./glass";
import "./QamariyaMark.css";

/**
 * The site's signature ornament: a qamariya fanlight (the arched,
 * coloured-glass window of Old Sana'a) in gypsum tracery. Decorative.
 */
export function QamariyaMark({ className }: { className?: string }) {
  const cx = 24;
  const cy = 22;
  return (
    <svg
      className={className ? `qamariya-mark ${className}` : "qamariya-mark"}
      viewBox="0 0 48 28"
      width="48"
      height="28"
      aria-hidden="true"
      focusable="false"
    >
      <path className="qamariya-mark__frame" d={`M2 ${cy} A22 22 0 0 1 46 ${cy} V26 H2Z`} />
      {GLASS_COLORS.map((color, index) => (
        <path
          key={color}
          className="qamariya-mark__pane"
          d={fanlightPane(cx, cy, 18, index, GLASS_COLORS.length)}
          style={{ fill: glassVar(index) }}
        />
      ))}
      <path className="qamariya-mark__hub" d={`M${cx - 5} ${cy} A5 5 0 0 1 ${cx + 5} ${cy}Z`} />
      <rect className="qamariya-mark__sill" x="2" y={cy} width="44" height="4" rx="1" />
    </svg>
  );
}
