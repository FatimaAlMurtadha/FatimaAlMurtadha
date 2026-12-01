import { Section } from "../../components/layout/Section";
import { Card } from "../../components/ui/Card";
import { ExternalLink } from "../../components/ui/ExternalLink";
import {
  DOCUMENT_CARDS,
  type DocumentCard,
  type DocumentFile,
  type DocumentGroup,
} from "../../content/documents";
import { EMAIL_ADDRESS } from "../../content/profile";
import { useMessages } from "../../i18n/useLanguage";
import { createMailtoUrl } from "../../lib/mailto";
import { publicAssetUrl } from "../../lib/publicAssetUrl";
import "../../components/ui/Button.css";
import "./DocumentsSection.css";

export function DocumentsSection() {
  const { documents } = useMessages();

  return (
    <Section id="documents" title={documents.title}>
      <ul className="documents__grid">
        {DOCUMENT_CARDS.map((card) => (
          <DocumentCardView key={card.id} card={card} />
        ))}
      </ul>
    </Section>
  );
}

function DocumentCardView({ card }: { card: DocumentCard }) {
  const { documents } = useMessages();
  return (
    <Card as="li" accent="decorative">
      <h3 className="card__title">{documents.cardTitles[card.id]}</h3>
      {card.kind === "file-list" ? (
        <DocumentFileList files={card.files} context={documents.cardTitles[card.id]} />
      ) : (
        card.groups.map((group) => <DocumentGroupView key={group.id} group={group} />)
      )}
    </Card>
  );
}

function DocumentGroupView({ group }: { group: DocumentGroup }) {
  const { documents } = useMessages();

  return (
    <div className="documents__group">
      <h4 className="documents__group-title">{documents.groupTitles[group.id]}</h4>
      {group.kind === "files" ? (
        <DocumentFileList files={group.files} context={documents.groupTitles[group.id]} />
      ) : (
        <a
          className="button button--accent-outline"
          href={createMailtoUrl(EMAIL_ADDRESS, { subject: documents.requestEmailSubject })}
        >
          {documents.requestButton}
        </a>
      )}
    </div>
  );
}

/**
 * `context` (the card or group title) is appended for screen readers, so links
 * like "English" stay distinguishable in a links list.
 */
function DocumentFileList({ files, context }: { files: readonly DocumentFile[]; context: string }) {
  const { documents } = useMessages();
  return (
    <ul className="documents__files">
      {files.map((file) => (
        <li key={file.id}>
          <ExternalLink href={publicAssetUrl(file.path)}>
            {documents.fileLabels[file.id]}
            <span className="visually-hidden"> – {context}</span>
          </ExternalLink>{" "}
          <span className="documents__format">{file.format}</span>
        </li>
      ))}
    </ul>
  );
}
