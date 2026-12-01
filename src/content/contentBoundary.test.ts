import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Portfolio content (src/content) and translations (src/i18n/locales) must stay
 * plain TypeScript data: no React, no images/CSS or other bundler-only imports.
 * That keeps them reusable outside the React app, e.g. by a future server-side
 * assistant answering questions about the portfolio, or a build-time index.
 */
const CONTENT_DIRECTORIES = ["src/content", "src/i18n/locales"];

function sourceFiles(directory: string): string[] {
  return readdirSync(join(process.cwd(), directory))
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
    .map((name) => join(directory, name));
}

function importSpecifiers(source: string): string[] {
  // Matches `… from "x"`, bare `import "x"` and dynamic `import("x")`.
  return [...source.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+)["']/g)].flatMap((match) =>
    match[1] === undefined ? [] : [match[1]],
  );
}

function isPlainDataImport(specifier: string): boolean {
  const isRelativeModule = specifier.startsWith(".") && !/\.[a-z0-9]+$/i.test(specifier);
  return isRelativeModule || specifier.endsWith(".ts");
}

describe("content boundary", () => {
  const files = CONTENT_DIRECTORIES.flatMap(sourceFiles);

  it("finds the content modules", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files)("%s imports only plain TypeScript modules", (file) => {
    const source = readFileSync(join(process.cwd(), file), "utf8");
    const disallowed = importSpecifiers(source).filter((spec) => !isPlainDataImport(spec));
    expect(disallowed).toEqual([]);
  });
});
