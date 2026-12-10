import type { SectionId } from "../app/sections";
import type { CareerEntryId } from "../content/career";
import type { DocumentCardId, DocumentFileId, DocumentGroupId } from "../content/documents";
import type { SocialLinkId } from "../content/profile";
import type { ProjectId } from "../content/projects";
import type { SkillGroupId } from "../content/skills";
import type { AssistantClientErrorCode } from "../features/assistant/contract";

export interface ProjectText {
  title: string;
  summary: string;
  /** Detailed case-study bullet points. Omit for short project entries. */
  contributions?: readonly string[];
}

export interface SkillGroupText {
  title: string;
  items: readonly string[];
}

export interface CareerEntryText {
  period: string;
  role: string;
  description: string;
  /** Optional bullet points: responsibilities and achievements. */
  highlights?: readonly string[];
}

/**
 * Every translatable string on the site.
 *
 * Each locale file is typed as `Messages`, so a missing or misspelled key is
 * a compile error. `Record<SomeId, …>` fields tie translations to the content
 * modules: adding a project, section or skill group without translating it in
 * every locale fails the type check.
 */
export interface Messages {
  meta: {
    /** Document `<title>`. */
    title: string;
  };
  header: {
    skipToContent: string;
    brandName: string;
    mainNavigation: string;
    languageSwitcher: string;
    /** Label for the theme toggle; its pressed state means "dark theme on". */
    darkTheme: string;
    /** Toggle between the Old Sana'a design (off) and the Qamariya design (on). */
    qamariyaDesign: string;
    openMenu: string;
    closeMenu: string;
    menuTitle: string;
    menuFooterText: string;
  };
  nav: Record<SectionId, string>;
  common: {
    /** Appended (visually hidden) to links that open a new tab. */
    opensInNewTab: string;
  };
  socialLinks: Record<SocialLinkId, string>;
  hero: {
    name: string;
    role: string;
    subtitle: string;
    tagline: string;
    quote: string;
    callToAction: string;
    portraitAlt: string;
    portraitCaption: string;
  };
  about: {
    title: string;
    paragraphs: readonly string[];
    noteTitle: string;
    noteText: string;
  };
  skills: {
    title: string;
    groups: Record<SkillGroupId, SkillGroupText>;
  };
  projects: {
    title: string;
    contributionsHeading: string;
    technologiesHeading: string;
    repositoryLink: string;
    items: Record<ProjectId, ProjectText>;
  };
  career: {
    title: string;
    entries: Record<CareerEntryId, CareerEntryText>;
  };
  documents: {
    title: string;
    cardTitles: Record<DocumentCardId, string>;
    groupTitles: Record<DocumentGroupId, string>;
    fileLabels: Record<DocumentFileId, string>;
    requestButton: string;
    requestEmailSubject: string;
  };
  contact: {
    title: string;
    contactTitle: string;
    addressLabel: string;
    address: string;
    emailLabel: string;
    languagesTitle: string;
    languages: readonly string[];
    connectTitle: string;
  };
  footer: {
    copyrightName: string;
  };
  assistant: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    welcome: string;
    /** Starter questions shown before the first message. */
    suggestions: readonly string[];
    inputLabel: string;
    inputPlaceholder: string;
    inputHint: string;
    send: string;
    expand: string;
    close: string;
    newConversation: string;
    jumpToLatest: string;
    typing: string;
    /** Visually hidden speaker labels for screen readers. */
    visitorLabel: string;
    assistantLabel: string;
    truncated: string;
    disclaimer: string;
    retry: string;
    errors: Record<AssistantClientErrorCode, string>;
    emailDraft: {
      title: string;
      intro: string;
      to: string;
      subject: string;
      message: string;
      openEmailApp: string;
      note: string;
    };
  };
}
