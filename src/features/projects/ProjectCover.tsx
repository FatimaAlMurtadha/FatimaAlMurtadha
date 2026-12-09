import { fanlightPane, glassVar } from "../../components/ui/glass";

/**
 * A small generated artwork at the top of each project card: an Old Sana'a
 * facade with a row of qamariya windows. The number of windows and the order
 * of the glass colours come from the project id, so every project gets its
 * own stable picture. Decorative (aria-hidden); colours come from tokens.
 * Windows glow at night through the same --scene-window-glow as the hero.
 */

const WIDTH = 600;
const HEIGHT = 150;

function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return Math.abs(value) || 1;
}

export function ProjectCover({ projectId }: { projectId: string }) {
  const seed = hash(projectId);
  const windows = 4 + (seed % 3); // 4–6 windows
  const glassOffset = seed % 5;
  const windowWidth = 34;
  const gap = (WIDTH - windows * windowWidth) / (windows + 1);
  const fanlightY = 58;

  return (
    <svg
      className="project-cover"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="project-cover__wall" width={WIDTH} height={HEIGHT} />
      <rect className="project-cover__trim" y="22" width={WIDTH} height="5" />
      {Array.from({ length: windows }, (_, index) => {
        const x = gap + index * (windowWidth + gap);
        const cx = x + windowWidth / 2;
        const glass = glassOffset + index;
        return (
          <g key={x}>
            <circle
              className="project-cover__glow"
              cx={cx}
              cy={fanlightY + 14}
              r="34"
              style={{ fill: glassVar(glass) }}
            />
            <path
              className="project-cover__trim"
              d={`M${x - 5} ${fanlightY + 52} V${fanlightY} A${windowWidth / 2 + 5} ${windowWidth / 2 + 5} 0 0 1 ${x + windowWidth + 5} ${fanlightY} V${fanlightY + 52}Z`}
            />
            {[0, 1, 2, 3].map((pane) => (
              <path
                key={pane}
                d={fanlightPane(cx, fanlightY, windowWidth / 2, pane, 4)}
                style={{ fill: glassVar(glass + pane) }}
              />
            ))}
            <rect
              className="project-cover__window"
              x={x}
              y={fanlightY + 4}
              width={windowWidth}
              height="44"
            />
            <rect
              className="project-cover__window-lit"
              x={x}
              y={fanlightY + 4}
              width={windowWidth}
              height="44"
            />
          </g>
        );
      })}
      <path
        className="project-cover__ground"
        d={`M0 ${HEIGHT - 26} C 150 ${HEIGHT - 36} 300 ${HEIGHT - 16} 450 ${HEIGHT - 30} C 520 ${HEIGHT - 36} 570 ${HEIGHT - 28} 600 ${HEIGHT - 24} V${HEIGHT} H0Z`}
      />
    </svg>
  );
}
