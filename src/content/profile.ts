/**
 * Profile facts. Content modules are plain, framework-free data: no React and
 * no bundler-only imports (images, CSS), so they can also be read by tooling
 * or a future server-side assistant. Presentation assets stay in components.
 */
import { createMailtoUrl } from "../lib/mailto";

export type SocialLinkId = "email" | "linkedin" | "github";

export interface SocialLink {
  id: SocialLinkId;
  href: string;
  /** Font Awesome class names for the icon. */
  iconClassName: string;
  opensInNewTab: boolean;
}

export const EMAIL_ADDRESS = "sukaina77150@gmail.com";

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: "email",
    href: createMailtoUrl(EMAIL_ADDRESS),
    iconClassName: "fa-solid fa-envelope",
    opensInNewTab: false,
  },
  {
    id: "linkedin",
    href: "https://www.linkedin.com/in/fatima-al-murtadha-8a19b9294/",
    iconClassName: "fa-brands fa-linkedin",
    opensInNewTab: true,
  },
  {
    id: "github",
    href: "https://github.com/FatimaAlMurtadha",
    iconClassName: "fa-brands fa-github",
    opensInNewTab: true,
  },
];
