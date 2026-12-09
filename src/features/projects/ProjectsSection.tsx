import { useRef } from "react";
import { Section } from "../../components/layout/Section";
import { PROJECTS } from "../../content/projects";
import { useMessages } from "../../i18n/useLanguage";
import { ProjectCard } from "./ProjectCard";
import "./ProjectsSection.css";
import { useCardTilt } from "./useCardTilt";

export function ProjectsSection() {
  const { projects } = useMessages();
  const listRef = useRef<HTMLUListElement>(null);
  useCardTilt(listRef, ".project-card");

  return (
    <Section id="projects" title={projects.title}>
      <ul ref={listRef} className="projects__list">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </ul>
    </Section>
  );
}
