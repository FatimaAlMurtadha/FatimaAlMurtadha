import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DOCUMENT_CARDS, type DocumentFile } from "./documents";

function allFiles(): DocumentFile[] {
  return DOCUMENT_CARDS.flatMap((card) =>
    card.kind === "file-list"
      ? card.files
      : card.groups.flatMap((group) => (group.kind === "files" ? group.files : [])),
  );
}

describe("document files", () => {
  it.each(allFiles().map((file) => [file.id, file.path]))("%s exists at public/%s", (_id, path) => {
    // Vitest runs from the project root.
    expect(existsSync(join(process.cwd(), "public", path))).toBe(true);
  });

  it("uses unique ids", () => {
    const ids = allFiles().map((file) => file.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
