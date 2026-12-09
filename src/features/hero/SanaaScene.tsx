import { fanlightPane, glassVar } from "../../components/ui/glass";
import "./SanaaScene.css";

/**
 * Old Sana'a design — the hero's sky over Old Sana'a: mountains, the clay tower houses with
 * white gypsum bands and their qamariya windows. By day (light theme) a sun
 * and unlit windows; by night (dark theme) a moon, stars and windows glowing
 * in their glass colours. Colours come from the --scene-* and --glass-*
 * tokens. Purely decorative.
 *
 * Text never sits on the houses: they stand on the portrait side (and are
 * hidden on narrow screens, see HeroSection.css). Layers carry a depth
 * (--depth) used by the pointer parallax.
 */

const WIDTH = 1440;
const HEIGHT = 820;
const GROUND = 790;

/** Small deterministic random generator, so the scene is the same on every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const randomStar = seeded(7);
const STARS = Array.from({ length: 42 }, () => ({
  x: Math.round(randomStar() * WIDTH),
  y: Math.round(randomStar() * HEIGHT * 0.5),
  r: Math.round((0.8 + randomStar() * 1.5) * 10) / 10,
  delay: Math.round(randomStar() * 40) / 10,
}));

interface House {
  x: number;
  top: number;
  width: number;
}

/** Tower houses, standing on the portrait side of the sky (x > 900). */
const HOUSES: readonly House[] = [
  { x: 905, top: 470, width: 96 },
  { x: 1005, top: 400, width: 110 },
  { x: 1120, top: 445, width: 92 },
  { x: 1216, top: 380, width: 118 },
  { x: 1338, top: 430, width: 104 },
];

const FLOOR_HEIGHT = 78;

function HouseFacade({ house, houseIndex }: { house: House; houseIndex: number }) {
  const floors = Math.floor((GROUND - house.top - 20) / FLOOR_HEIGHT);
  const columns = house.width > 100 ? 3 : 2;
  const windowWidth = 18;
  const gap = (house.width - columns * windowWidth) / (columns + 1);

  return (
    <g>
      <rect
        className="hero-scene__house"
        x={house.x}
        y={house.top}
        width={house.width}
        height={GROUND - house.top}
      />
      <rect
        className="hero-scene__house-shade"
        x={house.x + house.width - 10}
        y={house.top}
        width="10"
        height={GROUND - house.top}
      />
      {/* Gypsum crown on top of the tower. */}
      <rect
        className="hero-scene__trim"
        x={house.x}
        y={house.top - 6}
        width={house.width}
        height="6"
      />
      {Array.from({ length: floors }, (_, floor) => {
        const floorTop = house.top + 14 + floor * FLOOR_HEIGHT;
        return (
          <g key={floorTop}>
            <rect
              className="hero-scene__trim"
              x={house.x}
              y={floorTop - 6}
              width={house.width}
              height="3"
            />
            {Array.from({ length: columns }, (_, column) => {
              const x = house.x + gap + column * (windowWidth + gap);
              const fanlightY = floorTop + 16;
              const paneIndex = houseIndex + floor + column;
              return (
                <g key={x}>
                  {/* Lamp glow behind a lit window (night only). */}
                  <circle
                    className="hero-scene__window-glow"
                    cx={x + windowWidth / 2}
                    cy={fanlightY + 10}
                    r="20"
                    style={{ fill: glassVar(paneIndex) }}
                  />
                  {/* Gypsum frame, then the qamariya fanlight with three panes. */}
                  <path
                    className="hero-scene__trim"
                    d={`M${x - 3} ${fanlightY + 34} V${fanlightY} A${windowWidth / 2 + 3} ${windowWidth / 2 + 3} 0 0 1 ${x + windowWidth + 3} ${fanlightY} V${fanlightY + 34}Z`}
                  />
                  {[0, 1, 2].map((pane) => (
                    <path
                      key={pane}
                      d={fanlightPane(x + windowWidth / 2, fanlightY, windowWidth / 2, pane, 3)}
                      style={{ fill: glassVar(paneIndex + pane) }}
                    />
                  ))}
                  <rect
                    className="hero-scene__window"
                    x={x}
                    y={fanlightY + 3}
                    width={windowWidth}
                    height="28"
                  />
                  <rect
                    className="hero-scene__window-lit"
                    x={x}
                    y={fanlightY + 3}
                    width={windowWidth}
                    height="28"
                    style={{ animationDelay: `${(paneIndex * 0.7) % 5}s` }}
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

export function SanaaScene() {
  return (
    <svg
      className="hero-scene"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="hero-scene__sky-top" />
          <stop offset="1" className="hero-scene__sky-mid" />
        </linearGradient>
        <radialGradient id="hero-glow">
          <stop offset="0" className="hero-scene__glow-core" />
          <stop offset="1" className="hero-scene__glow-edge" />
        </radialGradient>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="url(#hero-sky)" />

      <g className="hero-scene__layer" style={{ "--depth": 0.3 }}>
        <circle cx="1080" cy="560" r="430" fill="url(#hero-glow)" />
        {STARS.map((star) => (
          <circle
            key={`${star.x}-${star.y}`}
            className="hero-scene__star"
            cx={star.x}
            cy={star.y}
            r={star.r}
            style={{ animationDelay: `${star.delay}s` }}
          />
        ))}
        <circle className="hero-scene__sun" cx="1290" cy="150" r="42" />
      </g>

      {/* The mountains around Sana'a. */}
      <g className="hero-scene__layer" style={{ "--depth": 0.8 }}>
        <path
          className="hero-scene__hill-far"
          d="M0 660 L120 610 L230 640 L360 586 L470 628 L600 590 L720 636 L860 560 L980 612 L1110 572 L1240 620 L1360 584 L1440 600 V820 H0Z"
        />
      </g>
      <g className="hero-scene__layer" style={{ "--depth": 1.2 }}>
        <path
          className="hero-scene__hill-mid"
          d="M0 724 C 180 700 360 736 560 716 C 760 696 960 734 1160 712 C 1300 698 1390 710 1440 716 V820 H0Z"
        />
      </g>

      <g className="hero-scene__layer hero-scene__houses" style={{ "--depth": 1.6 }}>
        {HOUSES.map((house, index) => (
          <HouseFacade key={house.x} house={house} houseIndex={index} />
        ))}
      </g>

      <path
        className="hero-scene__hill-near"
        d={`M0 ${GROUND} C 240 776 480 800 720 788 C 960 776 1200 798 1440 784 V${HEIGHT} H0Z`}
      />
    </svg>
  );
}
