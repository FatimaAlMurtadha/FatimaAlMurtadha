import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "../test/renderApp";
import { DESIGN_STORAGE_KEY } from "../theme/design";
import { THEME_STORAGE_KEY } from "../theme/theme";
import { SECTION_IDS } from "./sections";

describe("App", () => {
  it("renders every section with a navigation link that points at it", () => {
    renderApp();
    const nav = screen.getByRole("navigation", { name: "Main navigation" });

    for (const id of SECTION_IDS) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    const hrefs = within(nav)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(SECTION_IDS.map((id) => `#${id}`));
  });

  it("has one h1 and never skips a heading level", () => {
    renderApp();
    const levels = [...document.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((heading) =>
      Number(heading.tagName.slice(1)),
    );

    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.forEach((level, index) => {
      const previous = levels[index - 1] ?? 0;
      expect(level, `heading #${index} jumps from h${previous}`).toBeLessThanOrEqual(previous + 1);
    });
  });

  it("switches the whole page to Arabic, right-to-left", async () => {
    const { user } = renderApp();

    await user.click(screen.getByRole("button", { name: /^AR/ }));

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("فاطمة المرتضى");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("button", { name: /^AR/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^EN/ })).toHaveAttribute("aria-pressed", "false");
  });

  it("keeps the current language when its button is pressed again", async () => {
    const { user } = renderApp();

    await user.click(screen.getByRole("button", { name: /^EN/ }));

    expect(screen.getByRole("button", { name: /^EN/ })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("lang", "en");
  });

  it("toggles the theme without affecting the language", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: /^SV/ }));
    const toggle = screen.getByRole("button", { name: "Mörkt tema" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement).toHaveAttribute("lang", "sv");
  });
});

describe("Design switch", () => {
  it("switches between Old Sana'a and Qamariya without affecting theme or language", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: /^AR/ }));
    await user.click(screen.getByRole("button", { name: "المظهر الداكن" }));
    const toggle = screen.getByRole("button", { name: "تصميم القمرية" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).toHaveAttribute("data-design", "sanaa");
    expect(document.querySelector(".hero__window")).toBeNull();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-design", "qamariya");
    expect(window.localStorage.getItem(DESIGN_STORAGE_KEY)).toBe("qamariya");
    // The Qamariya hero: the portrait (same alt text) inside the arched window.
    expect(document.querySelector(".hero__window img.hero__portrait-image")).not.toBeNull();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveAttribute("lang", "ar");

    await user.click(toggle);

    expect(document.documentElement).toHaveAttribute("data-design", "sanaa");
    expect(document.querySelector(".hero__window")).toBeNull();
  });
});

describe("Mobile menu", () => {
  it("opens as a dialog, closes with Escape and returns focus to the menu button", async () => {
    const { user } = renderApp();
    const trigger = screen.getByRole("button", { name: "Open menu" });

    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Menu" });
    expect(within(dialog).getByRole("navigation", { name: "Main navigation" })).toBeVisible();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes and moves focus to the chosen section when a link is used", async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const dialog = await screen.findByRole("dialog", { name: "Menu" });

    await user.click(within(dialog).getByRole("link", { name: "Projects" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.getElementById("projects")).toHaveFocus();
    expect(window.location.hash).toBe("#projects");
  });
});
