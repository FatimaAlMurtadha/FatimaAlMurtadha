import { Section } from "../../components/layout/Section";
import { Card } from "../../components/ui/Card";
import { glassVar } from "../../components/ui/glass";
import { SKILL_GROUP_IDS } from "../../content/skills";
import { useMessages } from "../../i18n/useLanguage";
import "./SkillsSection.css";

export function SkillsSection() {
  const { skills } = useMessages();

  return (
    <Section id="skills" title={skills.title}>
      <ul className="skills__grid">
        {SKILL_GROUP_IDS.map((groupId, index) => {
          const group = skills.groups[groupId];
          return (
            <Card
              as="li"
              key={groupId}
              className="card--glow"
              // Each skill card glows in a different qamariya glass colour.
              style={{ "--card-glow": glassVar(index) }}
            >
              <h3 className="card__title">{group.title}</h3>
              <ul className="skills__items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          );
        })}
      </ul>
    </Section>
  );
}
