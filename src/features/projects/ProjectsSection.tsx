import { Section } from "../../components/layout/Section";
import { PROJECTS } from "../../content/projects";
import { useMessages } from "../../i18n/useLanguage";
import { ProjectCard } from "./ProjectCard";
import "./ProjectsSection.css";

export function ProjectsSection() {
  const { projects } = useMessages();

  return (
    <Section id="projects" title={projects.title}>
      <ul className="projects__list">
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </ul>
    </Section>
  );
}
