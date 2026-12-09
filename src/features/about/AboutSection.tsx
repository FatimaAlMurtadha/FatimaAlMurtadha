import { Section } from "../../components/layout/Section";
import { Card } from "../../components/ui/Card";
import { useMessages } from "../../i18n/useLanguage";
import "./AboutSection.css";
import { LawToCode } from "./LawToCode";

export function AboutSection() {
  const { about } = useMessages();

  return (
    <Section id="about" title={about.title}>
      <div className="about__layout">
        <div className="about__text">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <LawToCode />
        </div>
        <Card as="aside" accent="secondary" tone="muted" className="about__note">
          <h3 className="about__note-title">{about.noteTitle}</h3>
          <p>{about.noteText}</p>
        </Card>
      </div>
    </Section>
  );
}
