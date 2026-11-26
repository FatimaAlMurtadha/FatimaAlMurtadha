import type { ReactNode } from "react";
import "./Card.css";

/** Colour of the inline-start edge, following the Sapin & Plum usage rules. */
export type CardAccent = "primary" | "secondary" | "decorative" | "none";

interface CardProps {
  /** Rendered element; use "li" when the card is an item of a list. */
  as?: "article" | "aside" | "li";
  accent?: CardAccent;
  /** "muted" uses the alternate surface, for supporting content. */
  tone?: "default" | "muted";
  className?: string;
  children: ReactNode;
}

export function Card({
  as: Element = "article",
  accent = "none",
  tone = "default",
  className,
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
  return <Element className={classNames}>{children}</Element>;
}
