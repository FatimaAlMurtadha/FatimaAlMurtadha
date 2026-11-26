export interface MailtoFields {
  subject?: string;
  body?: string;
}

/**
 * Builds a `mailto:` URL (RFC 6068). Contact on this static site goes through
 * the visitor's own email app — there is deliberately no email-sending backend.
 *
 * - Values are percent-encoded as UTF-8 (`encodeURIComponent`), so spaces are
 *   `%20` (never `+`) and Swedish/Arabic text survives.
 * - Line breaks in the body are normalised to CRLF, as the RFC requires.
 * - Empty fields are omitted.
 */
export function createMailtoUrl(to: string, fields: MailtoFields = {}): string {
  const query = [
    ["subject", fields.subject],
    ["body", fields.body?.replace(/\r?\n/g, "\r\n")],
  ]
    .filter((entry): entry is [string, string] => entry[1] !== undefined && entry[1] !== "")
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join("&");

  return query === "" ? `mailto:${to}` : `mailto:${to}?${query}`;
}
