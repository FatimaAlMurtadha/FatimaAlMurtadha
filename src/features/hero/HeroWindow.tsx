import type { ReactNode } from "react";
import { fanlightPane, glassVar } from "../../components/ui/glass";
import "./HeroWindow.css";

/** Outer ring and inner ring of the fanlight, like a real qamariya. */
const OUTER_PANES = 7;
const INNER_PANES = 4;

/**
 * Qamariya design — a large Sana'a window around the portrait: a gypsum frame topped by a
 * qamariya fanlight whose glass panes light up one by one on load
 * (HeroSection.css). The fanlight is decorative; the portrait inside keeps
 * its own alt text.
 *
 * The fanlight's frame is 10/200 = 5% of the window's width, the same as the
 * frame around the portrait (padding: 5% in HeroWindow.css), so the two line up at any size.
 */
export function HeroWindow({ children }: { children: ReactNode }) {
  const cx = 100;
  const cy = 100;
  return (
    <div className="hero__window">
      <svg className="hero__fanlight" viewBox="0 0 200 106" aria-hidden="true" focusable="false">
        <path className="hero__fanlight-frame" d={`M0 ${cy} A100 100 0 0 1 200 ${cy} V106 H0Z`} />
        {Array.from({ length: OUTER_PANES }, (_, index) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered list
            key={`outer-${index}`}
            className="hero__fanlight-pane"
            d={fanlightPane(cx, cy, 90, index, OUTER_PANES)}
            style={{ fill: glassVar(index), "--pane": index }}
          />
        ))}
        {Array.from({ length: INNER_PANES }, (_, index) => (
          <path
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered list
            key={`inner-${index}`}
            className="hero__fanlight-pane"
            d={fanlightPane(cx, cy, 52, index, INNER_PANES)}
            style={{ fill: glassVar(index + 3), "--pane": OUTER_PANES + index }}
          />
        ))}
        <path
          className="hero__fanlight-frame"
          d={`M${cx - 18} ${cy} A18 18 0 0 1 ${cx + 18} ${cy}Z`}
        />
      </svg>
      <div className="hero__window-body">{children}</div>
    </div>
  );
}
