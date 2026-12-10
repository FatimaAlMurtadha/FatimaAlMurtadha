import { type ReactNode, useRef } from "react";
import type { SectionId } from "../../app/sections";
import { useRevealOnce } from "../../hooks/useRevealOnce";
import { QamariyaMark } from "../ui/QamariyaMark";
import "./Section.css";

interface SectionProps {
  id: SectionId;
  title: string;
  children: ReactNode;
}

/**
 * A titled page section. It is the navigation target for `#id` links and is
 * programmatically focusable (tabIndex -1) so focus can follow navigation.
 */
export function Section({ id, title, children }: SectionProps) {
  const headingId = `${id}-heading`;
  // Qamariya design: the ornament's glass panes light up one by one when the
  // section scrolls in (QamariyaMark.css; no effect in the Old Sana'a design).
  const ornamentRef = useRef<HTMLDivElement>(null);
  const { animate, revealed } = useRevealOnce(ornamentRef);
  const ornamentClass = [
    "section__ornament",
    animate && "qamariya-lights",
    animate && revealed && "is-lit",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <section id={id} aria-labelledby={headingId} tabIndex={-1} className="section">
      <h2 id={headingId} className="section__title">
        {title}
      </h2>
      <div ref={ornamentRef} className={ornamentClass}>
        <QamariyaMark />
      </div>
      {children}
    </section>
  );
}
