import { SocialLinks } from "../../components/ui/SocialLinks";
import { PORTRAIT_URL } from "../../content/profile";
import { useMessages } from "../../i18n/useLanguage";
import "../../components/ui/Button.css";
import "./HeroSection.css";

// Intrinsic size of src/assets/portrait.jpg; reserves space to avoid layout shift.
const PORTRAIT_WIDTH = 843;
const PORTRAIT_HEIGHT = 975;

export function HeroSection() {
  const { hero } = useMessages();

  return (
    <section id="hero" className="hero" aria-labelledby="hero-heading" tabIndex={-1}>
      <div className="hero__content">
        <h1 id="hero-heading" className="hero__name">
          {hero.name}
        </h1>
        <p className="hero__role">{hero.role}</p>
        <p className="hero__subtitle">{hero.subtitle}</p>
        <p className="hero__tagline">{hero.tagline}</p>
        <blockquote className="hero__quote">
          <p>{hero.quote}</p>
        </blockquote>
        <a href="#projects" className="button button--primary hero__cta">
          {hero.callToAction}
        </a>
        <SocialLinks className="hero__social" />
      </div>

      <figure className="hero__portrait">
        <img
          className="hero__portrait-image"
          src={PORTRAIT_URL}
          alt={hero.portraitAlt}
          width={PORTRAIT_WIDTH}
          height={PORTRAIT_HEIGHT}
        />
        <figcaption className="hero__portrait-caption">{hero.portraitCaption}</figcaption>
      </figure>
    </section>
  );
}
