import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../app/App";
import { AppProviders } from "../app/AppProviders";
import { ABOUT_CODE } from "../content/aboutCode";
import { MESSAGES } from "../i18n/locales";
import { installIntersectionObserverMock } from "../test/intersectionObserver";
import { setSystemPrefersReducedMotion } from "../test/systemColorScheme";
import { ASSISTANT_GREETED_KEY } from "./assistant/AssistantWidget";
import { LANGUAGE_INTRO_STEP_MS } from "./hero/useLanguageIntro";

const FULL_CODE = ABOUT_CODE.map((token) => token.text).join("");

function renderApp() {
  return render(
    <AppProviders>
      <App />
    </AppProviders>,
  );
}

/** The language currently shown by the hero name (the visible variant). */
function shownHeroLanguage() {
  return document.querySelector(".hero__name .is-current")?.getAttribute("lang");
}

function nextIntroStep() {
  act(() => {
    vi.advanceTimersByTime(LANGUAGE_INTRO_STEP_MS);
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Three languages (hero)", () => {
  it("plays the name through Swedish and Arabic once, then settles on English", () => {
    vi.useFakeTimers();
    renderApp();
    const heading = screen.getByRole("heading", { level: 1 });

    expect(shownHeroLanguage()).toBe("en");
    nextIntroStep();
    expect(shownHeroLanguage()).toBe("sv");
    nextIntroStep();
    expect(shownHeroLanguage()).toBe("ar");
    nextIntroStep();
    expect(shownHeroLanguage()).toBe("en");
    act(() => {
      vi.advanceTimersByTime(LANGUAGE_INTRO_STEP_MS * 5);
    });
    expect(shownHeroLanguage()).toBe("en");

    // Screen readers only ever hear the real name, never the intro.
    expect(heading).toHaveAccessibleName(MESSAGES.en.hero.name);
  });

  it("stops as soon as the visitor picks a language", () => {
    vi.useFakeTimers();
    renderApp();
    nextIntroStep();
    expect(shownHeroLanguage()).toBe("sv");

    fireEvent.click(screen.getByRole("button", { name: /^AR/ }));
    act(() => {
      vi.advanceTimersByTime(LANGUAGE_INTRO_STEP_MS * 5);
    });

    expect(shownHeroLanguage()).toBe("ar");
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(MESSAGES.ar.hero.name);
  });
});

describe("Journey line (career)", () => {
  it("draws only once the timeline scrolls into view", () => {
    const io = installIntersectionObserverMock();
    const { container } = renderApp();
    const timeline = container.querySelector(".timeline");
    if (timeline === null) throw new Error("timeline missing");

    expect(timeline).toHaveClass("timeline--animate");
    expect(timeline).not.toHaveClass("is-revealed");

    act(() => io.reveal(timeline));

    expect(timeline).toHaveClass("is-revealed");
  });

  it("is shown immediately when the browser cannot detect scrolling", () => {
    const { container } = renderApp();
    expect(container.querySelector(".timeline")).not.toHaveClass("timeline--animate");
  });
});

describe("From law to code (about)", () => {
  it("types the snippet once it is in view, while screen readers get it all at once", () => {
    vi.useFakeTimers();
    const io = installIntersectionObserverMock();
    const { container } = renderApp();
    const figure = container.querySelector(".law-to-code");
    const typed = container.querySelector(".law-to-code__code");
    if (figure === null || typed === null) throw new Error("editor missing");

    expect(container.querySelector(".law-to-code pre.visually-hidden")).toHaveTextContent(
      "basedIn",
    );
    expect(typed.textContent).toBe("");

    act(() => io.reveal(figure));
    for (let tick = 0; tick < FULL_CODE.length; tick++) {
      act(() => {
        vi.advanceTimersByTime(30);
      });
    }

    expect(typed.textContent).toBe(FULL_CODE);
  });
});

describe("Assistant sparkle", () => {
  it("twinkles on the first visit only", () => {
    renderApp();
    const launcher = () => screen.getByRole("button", { name: "Ask the AI assistant" });
    expect(launcher()).toHaveClass("assistant-launcher--greet");
    expect(window.localStorage.getItem(ASSISTANT_GREETED_KEY)).toBe("1");

    cleanup();
    renderApp();
    expect(launcher()).not.toHaveClass("assistant-launcher--greet");
  });
});

describe("Reduced motion", () => {
  it("turns every animation off and shows final content right away", () => {
    vi.useFakeTimers();
    setSystemPrefersReducedMotion(true);
    installIntersectionObserverMock();
    const { container } = renderApp();

    act(() => {
      vi.advanceTimersByTime(LANGUAGE_INTRO_STEP_MS * 5);
    });

    expect(shownHeroLanguage()).toBe("en");
    expect(container.querySelector(".timeline")).not.toHaveClass("timeline--animate");
    expect(container.querySelector(".law-to-code__code")?.textContent).toBe(FULL_CODE);
  });
});
