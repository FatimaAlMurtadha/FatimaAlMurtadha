import portraitUrl from "../assets/portrait.jpg";

export type SocialLinkId = "email" | "linkedin" | "github";

export interface SocialLink {
  id: SocialLinkId;
  href: string;
  /** Font Awesome class names for the icon. */
  iconClassName: string;
  opensInNewTab: boolean;
}

export const EMAIL_ADDRESS = "sukaina77150@gmail.com";

export const PORTRAIT_URL = portraitUrl;

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: "email",
    href: `mailto:${EMAIL_ADDRESS}`,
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
