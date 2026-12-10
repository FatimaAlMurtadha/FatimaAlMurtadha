import { useRef } from "react";
import portraitUrl from "../../assets/portrait.jpg";
import { SocialLinks } from "../../components/ui/SocialLinks";
import { LANGUAGE_CONFIG, type Language, SUPPORTED_LANGUAGES } from "../../i18n/languages";
import { MESSAGES } from "../../i18n/locales";
import { useLanguage } from "../../i18n/useLanguage";
import { useDesign } from "../../theme/useDesign";
import "../../components/ui/Button.css";
import "./HeroSection.css";
import { HeroScene } from "./HeroScene";
import { HeroWindow } from "./HeroWindow";
import { useLanguageIntro } from "./useLanguageIntro";
import { useSceneParallax } from "./useSceneParallax";

// Intrinsic size of src/assets/portrait.jpg; reserves space to avoid layout shift.
const PORTRAIT_WIDTH = 843;
const PORTRAIT_HEIGHT = 975;

/**
 * All languages' versions stacked in one grid cell: the box is always as big
 * as the longest one, so switching never moves the content below. Decorative
 * (aria-hidden); the real text is announced from the visually hidden copy.
 */
function LanguageStack({ shown, pick }: { shown: Language; pick: (code: Language) => string }) {
  return (
    <span className="hero__stack" aria-hidden="true">
      {SUPPORTED_LANGUAGES.map((code) => (
        <span
          key={code}
          lang={code}
          dir={LANGUAGE_CONFIG[code].direction}
          className={code === shown ? "hero__variant is-current" : "hero__variant"}
        >
          {pick(code)}
        </span>
      ))}
    </span>
  );
}

export function HeroSection() {
  const { language, messages } = useLanguage();
  const { hero } = messages;
  // Three languages: name and title play through EN/SV/AR once on load.
  const shown = useLanguageIntro(language);
  const heroRef = useRef<HTMLElement>(null);
  const { design } = useDesign();
  useSceneParallax(heroRef);

  const portrait = (
    <img
      className="hero__portrait-image"
      src={portraitUrl}
      alt={hero.portraitAlt}
      width={PORTRAIT_WIDTH}
      height={PORTRAIT_HEIGHT}
    />
  );

  return (
    <section ref={heroRef} id="hero" className="hero" aria-labelledby="hero-heading" tabIndex={-1}>
      <HeroScene />
      <div className="hero__content">
        <h1 id="hero-heading" className="hero__name">
          <span className="visually-hidden">{hero.name}</span>
          <LanguageStack shown={shown} pick={(code) => MESSAGES[code].hero.name} />
        </h1>
        <p className="hero__role">
          <span className="visually-hidden">{hero.role}</span>
          <LanguageStack shown={shown} pick={(code) => MESSAGES[code].hero.role} />
        </p>
        <p className="hero__subtitle">{hero.subtitle}</p>
        <p className="hero__tagline">{hero.tagline}</p>
        <blockquote className="hero__quote">
          <p>{hero.quote}</p>
        </blockquote>
        <a href="#projects" className="button button--highlight hero__cta">
          {hero.callToAction}
        </a>
        <SocialLinks className="hero__social" />
      </div>

      <figure
        className={
          design === "qamariya" ? "hero__portrait hero__portrait--window" : "hero__portrait"
        }
      >
        {/* Qamariya design: the portrait sits in an arched window. */}
        {design === "qamariya" ? <HeroWindow>{portrait}</HeroWindow> : portrait}
        <figcaption className="hero__portrait-caption">{hero.portraitCaption}</figcaption>
      </figure>
    </section>
  );
}
