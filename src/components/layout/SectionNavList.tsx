import type { MouseEvent } from "react";
import { SECTION_IDS, type SectionId } from "../../app/sections";
import { useMessages } from "../../i18n/useLanguage";

interface SectionNavListProps {
  activeSection: SectionId | null;
  className: string;
  /** Optional hook to customise navigation (the mobile menu uses it). */
  onNavigate?: (sectionId: SectionId, event: MouseEvent<HTMLAnchorElement>) => void;
}

/** The in-page links shared by the desktop navigation and the mobile menu. */
export function SectionNavList({ activeSection, className, onNavigate }: SectionNavListProps) {
  const messages = useMessages();
  return (
    <ul className={className}>
      {SECTION_IDS.map((sectionId) => (
        <li key={sectionId}>
          <a
            href={`#${sectionId}`}
            aria-current={sectionId === activeSection ? "true" : undefined}
            onClick={onNavigate ? (event) => onNavigate(sectionId, event) : undefined}
          >
            {messages.nav[sectionId]}
          </a>
        </li>
      ))}
    </ul>
  );
}
