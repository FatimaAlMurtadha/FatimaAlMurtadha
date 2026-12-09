import type { ReactNode } from "react";
import type { SectionId } from "../../app/sections";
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
  return (
    <section id={id} aria-labelledby={headingId} tabIndex={-1} className="section">
      <h2 id={headingId} className="section__title">
        {title}
      </h2>
      <QamariyaMark className="section__ornament" />
      {children}
    </section>
  );
}
