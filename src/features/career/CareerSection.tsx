import { useRef } from "react";
import { Section } from "../../components/layout/Section";
import { Card } from "../../components/ui/Card";
import { ExternalLink } from "../../components/ui/ExternalLink";
import { glassVar } from "../../components/ui/glass";
import { CAREER_ENTRIES } from "../../content/career";
import { useRevealOnce } from "../../hooks/useRevealOnce";
import { useMessages } from "../../i18n/useLanguage";
import "./CareerSection.css";

export function CareerSection() {
  const { career } = useMessages();
  const timelineRef = useRef<HTMLOListElement>(null);
  // Journey line: the line draws itself and each stop appears as it arrives.
  const { animate, revealed } = useRevealOnce(timelineRef);
  const timelineClass = [
    "timeline",
    animate && "timeline--animate",
    animate && revealed && "is-revealed",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Section id="career" title={career.title}>
      <ol ref={timelineRef} className={timelineClass}>
        {CAREER_ENTRIES.map((entry, index) => {
          const text = career.entries[entry.id];
          return (
            <Card
              as="li"
              key={entry.id}
              className="timeline__item"
              style={{ "--timeline-index": index, "--timeline-glass": glassVar(index) }}
            >
              <p className="timeline__period">{text.period}</p>
              <h3 className="timeline__role">{text.role}</h3>
              <p className="timeline__description">{text.description}</p>
              {text.highlights !== undefined && (
                <ul className="timeline__highlights">
                  {text.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              )}
              {"link" in entry && (
                <ExternalLink href={entry.link.url} className="timeline__link">
                  {entry.link.label}
                </ExternalLink>
              )}
            </Card>
          );
        })}
      </ol>
    </Section>
  );
}
