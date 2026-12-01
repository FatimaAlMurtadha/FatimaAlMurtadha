import { Section } from "../../components/layout/Section";
import { Card } from "../../components/ui/Card";
import { ExternalLink } from "../../components/ui/ExternalLink";
import { CAREER_ENTRIES } from "../../content/career";
import { useMessages } from "../../i18n/useLanguage";
import "./CareerSection.css";

export function CareerSection() {
  const { career } = useMessages();

  return (
    <Section id="career" title={career.title}>
      <ol className="timeline">
        {CAREER_ENTRIES.map((entry) => {
          const text = career.entries[entry.id];
          return (
            <Card as="li" key={entry.id} className="timeline__item">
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
