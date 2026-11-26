import { describe, expect, it } from "vitest";
import { SUPPORTED_LANGUAGES } from "../languages";
import { MESSAGES } from "./index";

/**
 * TypeScript already guarantees every locale has every key. These tests catch
 * what the type system cannot: empty strings and lists that lost or gained
 * items in translation (e.g. a dropped project contribution).
 */

type Path = string;

function collectStrings(value: unknown, path: Path, out: Map<Path, string>): void {
  if (typeof value === "string") {
    out.set(path, value);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => {
      collectStrings(item, `${path}[${index}]`, out);
    });
  } else if (typeof value === "object" && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      collectStrings(child, path ? `${path}.${key}` : key, out);
    }
  }
}

function stringsOf(language: keyof typeof MESSAGES): Map<Path, string> {
  const strings = new Map<Path, string>();
  collectStrings(MESSAGES[language], "", strings);
  return strings;
}

const english = stringsOf("en");

describe.each(SUPPORTED_LANGUAGES)("locale %s", (language) => {
  const strings = stringsOf(language);

  it("has no empty strings", () => {
    const empty = [...strings].filter(([, text]) => text.trim() === "").map(([path]) => path);
    expect(empty).toEqual([]);
  });

  it("has exactly the same entries as English, including list lengths", () => {
    expect([...strings.keys()].sort()).toEqual([...english.keys()].sort());
  });
});
