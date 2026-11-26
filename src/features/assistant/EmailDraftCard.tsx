import { EMAIL_ADDRESS } from "../../content/profile";
import { useMessages } from "../../i18n/useLanguage";
import { createMailtoUrl } from "../../lib/mailto";
import type { EmailDraft } from "./contract";

/**
 * Preview of an email the assistant prepared. Nothing is sent from the site:
 * the visitor reviews it and explicitly opens their own email app.
 */
export function EmailDraftCard({ draft }: { draft: EmailDraft }) {
  const { emailDraft: text } = useMessages().assistant;

  return (
    <section className="assistant-draft" aria-label={text.title}>
      <h3 className="assistant-draft__title">{text.title}</h3>
      <dl className="assistant-draft__fields">
        <dt>{text.to}</dt>
        <dd dir="ltr">{EMAIL_ADDRESS}</dd>
        <dt>{text.subject}</dt>
        <dd dir="auto">{draft.subject}</dd>
        <dt>{text.message}</dt>
        <dd dir="auto" className="assistant-draft__body">
          {draft.body}
        </dd>
      </dl>
      <a
        className="button button--primary assistant-draft__action"
        href={createMailtoUrl(EMAIL_ADDRESS, draft)}
      >
        {text.openEmailApp}
      </a>
      <p className="assistant-draft__note">{text.note}</p>
    </section>
  );
}
