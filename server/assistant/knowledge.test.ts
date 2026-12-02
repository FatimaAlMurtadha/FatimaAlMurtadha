// @vitest-environment node
import { describe, expect, it } from "vitest";
import { CAREER_ENTRIES } from "../../src/content/career";
import { PROJECTS } from "../../src/content/projects";
import { SUPPORTED_LANGUAGES } from "../../src/i18n/languages";
import { MESSAGES } from "../../src/i18n/locales";
import { buildRequestContext, buildSystemPrompt } from "./knowledge";

describe.each(SUPPORTED_LANGUAGES)("assistant knowledge (%s)", (language) => {
  const prompt = buildSystemPrompt(language);
  const text = MESSAGES[language];

  it("contains every project in the visitor's language, with its repository", () => {
    for (const project of PROJECTS) {
      expect(prompt).toContain(text.projects.items[project.id].title);
      expect(prompt).toContain(project.repositoryUrl);
    }
  });

  it("contains every career entry, including its highlights", () => {
    for (const entry of CAREER_ENTRIES) {
      const career = text.career.entries[entry.id];
      expect(prompt).toContain(career.role);
      for (const highlight of career.highlights ?? []) expect(prompt).toContain(highlight);
    }
  });

  it("has no unresolved values and no Markdown headings in the facts", () => {
    expect(prompt).not.toMatch(/undefined|\[object Object\]/);
    expect(prompt).not.toMatch(/^#{1,6} /m);
  });

  it("is identical on every call, so it can be cached", () => {
    expect(buildSystemPrompt(language)).toBe(prompt);
  });
});

describe("request context", () => {
  it("names the visitor's interface language", () => {
    expect(buildRequestContext("sv")).toContain("Swedish");
    expect(buildRequestContext("ar")).toContain("العربية");
  });
});
