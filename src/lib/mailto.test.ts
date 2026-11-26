import { describe, expect, it } from "vitest";
import { createMailtoUrl } from "./mailto";

describe("createMailtoUrl", () => {
  it("returns a bare address when there is nothing to prefill", () => {
    expect(createMailtoUrl("a@example.com")).toBe("mailto:a@example.com");
    expect(createMailtoUrl("a@example.com", { subject: "", body: "" })).toBe(
      "mailto:a@example.com",
    );
  });

  it("encodes spaces as %20 and reserved characters, never as +", () => {
    expect(createMailtoUrl("a@example.com", { subject: "Q&A: 50% + more?" })).toBe(
      "mailto:a@example.com?subject=Q%26A%3A%2050%25%20%2B%20more%3F",
    );
  });

  it("keeps Swedish and Arabic text intact (UTF-8)", () => {
    const url = createMailtoUrl("a@example.com", { subject: "Begäran", body: "مرحبا" });
    const params = new URLSearchParams(url.split("?")[1]);
    expect(params.get("subject")).toBe("Begäran");
    expect(params.get("body")).toBe("مرحبا");
  });

  it("normalises body line breaks to CRLF", () => {
    expect(createMailtoUrl("a@example.com", { body: "Hi\nthere\r\nbye" })).toBe(
      "mailto:a@example.com?body=Hi%0D%0Athere%0D%0Abye",
    );
  });
});
