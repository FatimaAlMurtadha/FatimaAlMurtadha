import { glassVar } from "../../components/ui/glass";
import "./QamariyaScene.css";

/**
 * Qamariya design — the hero room: a gypsum-white wall and floor, with coloured light falling
 * from a high qamariya window (off-canvas, top of the portrait side) and
 * pooling on the floor. By night (dark theme) the wall is dark and the same
 * glass light glows brighter. Colours come from the --scene-* and --glass-*
 * tokens. Purely decorative.
 *
 * The beams are drawn at --scene-beam-opacity; text contrast is checked on
 * the wall *with* a beam tint on top (tools/contrast-check.ts), and the beams
 * stay on the portrait side anyway (hidden on narrow screens). Layers carry
 * a depth (--depth) used by the pointer parallax.
 */

const WIDTH = 1440;
const HEIGHT = 820;
const FLOOR = 700;

/** Where the light enters: above the top edge, on the portrait side. */
const SOURCE_X = 1400;
const SOURCE_Y = -60;
const BEAM_COUNT = 5;

/** Beams fan out from the source, pass behind the window and land side by side on the floor. */
const BEAMS = Array.from({ length: BEAM_COUNT }, (_, index) => {
  const landStart = 640 + index * 118;
  const landEnd = landStart + 96;
  const sourceStart = SOURCE_X - 70 + index * 30;
  return {
    index,
    path: `M${sourceStart} ${SOURCE_Y} L${sourceStart + 22} ${SOURCE_Y} L${landEnd} ${FLOOR} L${landStart} ${FLOOR}Z`,
    poolX: (landStart + landEnd) / 2,
  };
});

export function QamariyaScene() {
  return (
    <svg
      className="hero-scene"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hero-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="hero-scene__sky-top" />
          <stop offset="1" className="hero-scene__sky-mid" />
        </linearGradient>
        <radialGradient id="hero-glow">
          <stop offset="0" className="hero-scene__glow-core" />
          <stop offset="1" className="hero-scene__glow-edge" />
        </radialGradient>
        {/* Light fades as it travels down to the floor. */}
        <linearGradient id="hero-beam-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.45" />
        </linearGradient>
        <mask
          id="hero-beam-mask"
          maskUnits="userSpaceOnUse"
          x="0"
          y={SOURCE_Y}
          width={WIDTH}
          height={FLOOR - SOURCE_Y}
        >
          <rect
            x="0"
            y={SOURCE_Y}
            width={WIDTH}
            height={FLOOR - SOURCE_Y}
            fill="url(#hero-beam-fade)"
          />
        </mask>
      </defs>

      {/* The gypsum wall. */}
      <rect width={WIDTH} height={HEIGHT} fill="url(#hero-wall)" />

      <g className="hero-scene__layer" style={{ "--depth": 0.3 }}>
        <circle cx="1060" cy="470" r="420" fill="url(#hero-glow)" />
      </g>

      {/* The floor and its skirting line. */}
      <rect
        className="hero-scene__hill-mid"
        x="0"
        y={FLOOR}
        width={WIDTH}
        height={HEIGHT - FLOOR}
      />
      <rect className="hero-scene__skirting" x="0" y={FLOOR - 2} width={WIDTH} height="2" />

      {/* Coloured light through the qamariya glass. */}
      <g className="hero-scene__layer hero-scene__light" style={{ "--depth": 0.9 }}>
        <g className="hero-scene__beams" mask="url(#hero-beam-mask)">
          {BEAMS.map((beam) => (
            <path
              key={beam.index}
              className="hero-scene__beam"
              d={beam.path}
              style={{ fill: glassVar(beam.index) }}
            />
          ))}
        </g>
        {BEAMS.map((beam) => (
          <ellipse
            key={beam.index}
            className="hero-scene__pool"
            cx={beam.poolX}
            cy={FLOOR + 22}
            rx="58"
            ry="12"
            style={{ fill: glassVar(beam.index), "--pane": beam.index }}
          />
        ))}
      </g>

      <path
        className="hero-scene__hill-near"
        d={`M0 790 C 240 776 480 800 720 788 C 960 776 1200 798 1440 784 V${HEIGHT} H0Z`}
      />
    </svg>
  );
}
