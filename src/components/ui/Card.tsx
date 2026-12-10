import type { CSSProperties, ReactNode } from "react";
import "./Card.css";

/** Colour of the soft corner glow, following the Qamariya palette rules. */
export type CardAccent = "primary" | "secondary" | "decorative" | "none";

interface CardProps {
  /** Rendered element; use "li" when the card is an item of a list. */
  as?: "article" | "aside" | "li";
  accent?: CardAccent;
  /** "muted" uses the alternate surface, for supporting content. */
  tone?: "default" | "muted";
  className?: string;
  /** For per-item CSS custom properties (e.g. animation order). */
  style?: CSSProperties;
  children: ReactNode;
}

export function Card({
  as: Element = "article",
  accent = "none",
  tone = "default",
  className,
  style,
  children,
}: CardProps) {
  const classNames = [
    "card",
    accent !== "none" && `card--accent-${accent}`,
    tone === "muted" && "card--tone-muted",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Element className={classNames} style={style}>
      {children}
    </Element>
  );
}
