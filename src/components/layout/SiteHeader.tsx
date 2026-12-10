import { SECTION_IDS } from "../../app/sections";
import { useActiveSection } from "../../hooks/useActiveSection";
import { useMessages } from "../../i18n/useLanguage";
import { DesignToggle } from "./DesignToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileNav } from "./MobileNav";
import { SectionNavList } from "./SectionNavList";
import { ThemeToggle } from "./ThemeToggle";
import "./SiteHeader.css";

export function SiteHeader({ mainContentId }: { mainContentId: string }) {
  const messages = useMessages();
  const activeSection = useActiveSection(SECTION_IDS);

  return (
    <>
      <a className="skip-link" href={`#${mainContentId}`}>
        {messages.header.skipToContent}
      </a>
      <header className="site-header">
        <a href="#hero" className="site-header__brand">
          <BrandMark />
          <span className="site-header__brand-name">{messages.header.brandName}</span>
        </a>
        <div className="site-header__end">
          <nav aria-label={messages.header.mainNavigation} className="site-header__nav">
            <SectionNavList className="site-header__nav-list" activeSection={activeSection} />
          </nav>
          <div className="site-header__controls">
            <LanguageSwitcher />
            <DesignToggle />
            <ThemeToggle />
            <MobileNav activeSection={activeSection} />
          </div>
        </div>
      </header>
    </>
  );
}

/** Decorative logo: outline in the brand colour (currentColor), dot in amber. */
function BrandMark() {
  return (
    <svg
      className="site-header__brand-mark"
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" />
      <path
        d="M 30 40 L 50 60 L 70 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="site-header__brand-dot" cx="50" cy="70" r="4" />
    </svg>
  );
}
