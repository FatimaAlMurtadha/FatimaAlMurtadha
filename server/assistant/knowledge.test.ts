// @vitest-environment node
import { describe, expect, it } from "vitest";
import { PROJECTS } from "../../src/content/projects";
import { en } from "../../src/i18n/locales/en";
import { buildRequestContext, buildSystemPrompt } from "./knowledge";

describe("assistant knowledge", () => {
  const prompt = buildSystemPrompt();

  it("contains every project, with its repository", () => {
    for (const project of PROJECTS) {
      expect(prompt).toContain(en.projects.items[project.id].title);
      expect(prompt).toContain(project.repositoryUrl);
    }
  });

  it("has no unresolved values", () => {
    expect(prompt).not.toMatch(/undefined|\[object Object\]/);
  });

  it("is identical on every call, so it can be cached", () => {
    expect(buildSystemPrompt()).toBe(prompt);
  });

  it("names the visitor's interface language in the per-request context", () => {
    expect(buildRequestContext("sv")).toContain("Svenska");
  });
});
