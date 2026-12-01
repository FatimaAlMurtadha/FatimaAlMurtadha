/**
 * Career timeline entries, newest first. Period, role and description are
 * translated in the locale files under `career.entries[<id>]`.
 */
interface CareerEntryDefinition {
  id: string;
  /** Optional external link, e.g. to the school or employer. */
  link?: { url: string; label: string };
}

export const CAREER_ENTRIES = [
  {
    id: "studentlitteratur-intern",
    link: { url: "https://www.studentlitteratur.se", label: "Studentlitteratur AB" },
  },
  {
    id: "nbi-student",
    link: {
      url: "https://www.nbi-handelsakademin.se/program/mjukvaruutvecklare-inriktning-ai/",
      label: "NBI Handelsakademin",
    },
  },
  { id: "sanaa-lecturer" },
  { id: "cambridge-teacher" },
  { id: "volunteer-teacher" },
] as const satisfies readonly CareerEntryDefinition[];

export type CareerEntryId = (typeof CAREER_ENTRIES)[number]["id"];
