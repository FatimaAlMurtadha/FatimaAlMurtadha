import "react";

declare module "react" {
  /** Allow CSS custom properties (e.g. `--timeline-index`) in `style` props. */
  interface CSSProperties {
    [property: `--${string}`]: string | number | undefined;
  }
}
