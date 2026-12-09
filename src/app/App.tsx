import { SiteFooter } from "../components/layout/SiteFooter";
import { SiteHeader } from "../components/layout/SiteHeader";
import { AboutSection } from "../features/about/AboutSection";
import { AssistantWidget } from "../features/assistant/AssistantWidget";
import { CareerSection } from "../features/career/CareerSection";
import { ContactSection } from "../features/contact/ContactSection";
import { DocumentsSection } from "../features/documents/DocumentsSection";
import { HeroSection } from "../features/hero/HeroSection";
import { ProjectsSection } from "../features/projects/ProjectsSection";
import { SkillsSection } from "../features/skills/SkillsSection";
import { useCardSpotlight } from "../hooks/useCardSpotlight";

const MAIN_CONTENT_ID = "main-content";

/** Page composition. Section order should match `SECTION_IDS` (the nav order). */
export function App() {
  // Cards catch glass-coloured light under the pointer (Card.css).
  useCardSpotlight();

  return (
    <>
      <SiteHeader mainContentId={MAIN_CONTENT_ID} />
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <CareerSection />
        <DocumentsSection />
        <ContactSection />
      </main>
      <SiteFooter />
      {/* Floating; hidden when no assistant backend is configured. */}
      <AssistantWidget />
    </>
  );
}
