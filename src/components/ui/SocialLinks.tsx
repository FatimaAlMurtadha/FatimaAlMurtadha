import { SOCIAL_LINKS, type SocialLink } from "../../content/profile";
import { useMessages } from "../../i18n/useLanguage";
import { ExternalLink } from "./ExternalLink";
import "./SocialLinks.css";

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={className ? `social-links ${className}` : "social-links"}>
      {SOCIAL_LINKS.map((link) => (
        <li key={link.id}>
          <SocialLinkItem link={link} />
        </li>
      ))}
    </ul>
  );
}

function SocialLinkItem({ link }: { link: SocialLink }) {
  const messages = useMessages();
  const content = (
    <>
      <i className={link.iconClassName} aria-hidden="true" />
      <span className="visually-hidden">{messages.socialLinks[link.id]}</span>
    </>
  );

  return link.opensInNewTab ? (
    <ExternalLink href={link.href} className="social-links__link">
      {content}
    </ExternalLink>
  ) : (
    <a href={link.href} className="social-links__link">
      {content}
    </a>
  );
}
