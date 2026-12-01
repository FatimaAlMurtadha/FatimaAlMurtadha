// @vitest-environment node
import { describe, expect, it } from "vitest";
import { toPlainText } from "./plainText";

describe("toPlainText", () => {
  it("removes headings, bold and horizontal rules", () => {
    expect(toPlainText("#### البرمجة\n- **C#**, Java\n---\nDone")).toBe(
      "البرمجة\n- C#, Java\n\nDone",
    );
  });

  it("normalises bullets and keeps '-' lists", () => {
    expect(toPlainText("* React\n+ TypeScript\n- CSS")).toBe("- React\n- TypeScript\n- CSS");
  });

  it("unwraps inline code, italics and links", () => {
    expect(
      toPlainText("Uses `Docker` and *CI/CD*. See [GitHub](https://github.com/FatimaAlMurtadha)."),
    ).toBe("Uses Docker and CI/CD. See GitHub (https://github.com/FatimaAlMurtadha).");
  });

  it("leaves ordinary text untouched", () => {
    const text = "C# and F# are languages. 5 * 3 = 15.\nAPI:er och dataflöden.";
    expect(toPlainText(text)).toBe(text);
  });

  it("collapses long runs of blank lines", () => {
    expect(toPlainText("One\n\n\n\nTwo")).toBe("One\n\nTwo");
  });
});
