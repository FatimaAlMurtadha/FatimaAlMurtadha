import { Section } from "../../components/layout/Section";
import { Card } from "../../components/ui/Card";
import { SocialLinks } from "../../components/ui/SocialLinks";
import { EMAIL_ADDRESS } from "../../content/profile";
import { useMessages } from "../../i18n/useLanguage";
import { createMailtoUrl } from "../../lib/mailto";
import "./ContactSection.css";

export function ContactSection() {
  const { contact } = useMessages();

  return (
    <Section id="contact" title={contact.title}>
      <div className="contact__grid">
        <Card accent="primary">
          <h3 className="card__title">{contact.contactTitle}</h3>
          <p>
            <span className="contact__label">{contact.addressLabel}</span> {contact.address}
          </p>
          <p>
            <span className="contact__label">{contact.emailLabel}</span>{" "}
            <a href={createMailtoUrl(EMAIL_ADDRESS)}>{EMAIL_ADDRESS}</a>
          </p>
        </Card>

        <Card accent="primary">
          <h3 className="card__title">{contact.languagesTitle}</h3>
          <ul className="contact__languages">
            {contact.languages.map((language) => (
              <li key={language}>{language}</li>
            ))}
          </ul>
        </Card>

        <Card accent="primary">
          <h3 className="card__title">{contact.connectTitle}</h3>
          <SocialLinks />
        </Card>
      </div>
    </Section>
  );
}
