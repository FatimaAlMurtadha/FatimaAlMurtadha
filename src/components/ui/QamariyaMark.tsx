import { fanlightPane, glassVar } from "./glass";
import "./QamariyaMark.css";

interface QamariyaMarkProps {
  className?: string;
  /** Number of glass panes in the fanlight (they cycle through the glass colours). */
  panes?: number;
}

/**
 * The site's signature ornament: a qamariya fanlight (the arched,
 * coloured-glass window of Old Sana'a) in gypsum tracery. Decorative.
 * Each pane carries its index as --pane, so CSS can light them one by one.
 */
export function QamariyaMark({ className, panes = 5 }: QamariyaMarkProps) {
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
      {Array.from({ length: panes }, (_, index) => (
        <path
          // Panes never reorder, so their position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered list
          key={index}
          className="qamariya-mark__pane"
          d={fanlightPane(cx, cy, 18, index, panes)}
          style={{ fill: glassVar(index), "--pane": index }}
        />
      ))}
      <path className="qamariya-mark__hub" d={`M${cx - 5} ${cy} A5 5 0 0 1 ${cx + 5} ${cy}Z`} />
      <rect className="qamariya-mark__sill" x="2" y={cy} width="44" height="4" rx="1" />
    </svg>
  );
}
