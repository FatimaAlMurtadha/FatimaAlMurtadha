import type { ComponentProps } from "react";
import { useMessages } from "../../i18n/useLanguage";

type ExternalLinkProps = Omit<ComponentProps<"a">, "target" | "rel"> & { href: string };

/**
 * Link that opens in a new tab, announces that to screen-reader users, and
 * does not give the opened page access to this window.
 */
export function ExternalLink({ children, ...anchorProps }: ExternalLinkProps) {
  const messages = useMessages();
  return (
    <a {...anchorProps} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="visually-hidden"> {messages.common.opensInNewTab}</span>
    </a>
  );
}
