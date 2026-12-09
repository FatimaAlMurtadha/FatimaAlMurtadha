import { Card } from "../../components/ui/Card";
import { ExternalLink } from "../../components/ui/ExternalLink";
import type { Project } from "../../content/projects";
import { useMessages } from "../../i18n/useLanguage";
import { ProjectCover } from "./ProjectCover";

export function ProjectCard({ project }: { project: Project }) {
  const { projects } = useMessages();
  const text = projects.items[project.id];

  return (
    <Card as="li" className="project-card">
      <ProjectCover projectId={project.id} />
      <h3 className="card__title">{text.title}</h3>
      <p>{text.summary}</p>

      {text.contributions !== undefined && (
        <>
          <h4 className="project-card__subheading">{projects.contributionsHeading}</h4>
          <ul className="project-card__contributions">
            {text.contributions.map((contribution) => (
              <li key={contribution}>{contribution}</li>
            ))}
          </ul>
        </>
      )}

      {project.technologies.length > 0 && (
        <>
          <h4 className="project-card__subheading">{projects.technologiesHeading}</h4>
          {/* Technology names are language-neutral, so marked as English for screen readers. */}
          <ul className="project-card__technologies" lang="en">
            {project.technologies.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
        </>
      )}

      <ExternalLink href={project.repositoryUrl} className="project-card__link">
        {projects.repositoryLink}
        <span className="visually-hidden">: {text.title}</span>
      </ExternalLink>
    </Card>
  );
}
