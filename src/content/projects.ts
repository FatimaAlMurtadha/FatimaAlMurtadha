/**
 * Language-neutral project data: identity, links and technologies.
 * Translatable text (title, summary, contributions) lives in the locale files
 * under `projects.items[<id>]`, which TypeScript requires for every id below.
 *
 * To add a project: add an entry here, then add its text to each locale.
 */
interface ProjectDefinition {
  id: string;
  repositoryUrl: string;
  /** Technology names are shown as-is in every language. */
  technologies: readonly string[];
}

export const PROJECTS = [
  {
    id: "ecommerce-purchase-prediction",
    repositoryUrl: "https://github.com/arbazshah52/E-commerce-ML",
    technologies: [
      "Python",
      "pandas",
      "NumPy",
      "scikit-learn",
      "Jupyter Notebook",
      "Streamlit",
      "ML Pipeline Design",
      "Feature Engineering",
      "Model Evaluation",
      "API Integration",
      "Model Testing",
      "Docker",
      "GitHub Actions",
      "CI/CD",
    ],
  },
  {
    id: "filmvisarna",
    repositoryUrl: "https://github.com/alireza8850/filmvisarna-ab/",
    technologies: [
      "React",
      "TypeScript",
      "C#",
      ".NET Minimal API",
      "SQL Server",
      "SSE",
      "REST API",
      "SCSS",
    ],
  },
  {
    id: "wordmaster",
    repositoryUrl: "https://github.com/Nehaasati/WordMaster",
    technologies: [
      "React",
      "TypeScript",
      "ASP.NET",
      "SignalR",
      "xUnit",
      "Playwright",
      "Postman",
      "GitHub Actions",
      "Docker",
    ],
  },
  {
    id: "trading-platform",
    repositoryUrl: "https://github.com/FatimaAlMurtadha/Trading-Platform",
    technologies: [],
  },
  {
    id: "travel-agency",
    repositoryUrl: "https://github.com/FatimaAlMurtadha/Resbyra",
    technologies: [],
  },
  {
    id: "patient-journal-db",
    repositoryUrl: "https://github.com/FatimaAlMurtadha/Patient_Journal_DB",
    technologies: [],
  },
  {
    id: "healthcare-system",
    repositoryUrl: "https://github.com/FatimaAlMurtadha/Healthcaresystem",
    technologies: [],
  },
] as const satisfies readonly ProjectDefinition[];

export type ProjectId = (typeof PROJECTS)[number]["id"];

export type Project = ProjectDefinition & { id: ProjectId };
