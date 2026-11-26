import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "./LanguageProvider";
import { LANGUAGE_STORAGE_KEY } from "./languages";
import { useLanguage } from "./useLanguage";

const wrapper = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>{children}</LanguageProvider>
);

describe("LanguageProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("starts in English on a first visit, even when the browser prefers another language", () => {
    vi.stubGlobal("navigator", { ...navigator, language: "sv-SE", languages: ["sv-SE", "ar"] });
    const { result } = renderHook(useLanguage, { wrapper });

    expect(result.current.language).toBe("en");
    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
  });

  it("restores a previously chosen language", () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "sv");
    const { result } = renderHook(useLanguage, { wrapper });

    expect(result.current.language).toBe("sv");
    expect(result.current.messages.nav.about).toBe("Om mig");
  });

  it("ignores an unknown stored value", () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "klingon");
    const { result } = renderHook(useLanguage, { wrapper });

    expect(result.current.language).toBe("en");
  });

  it("switches to Arabic: persists it, sets lang/dir and the page title", () => {
    const { result } = renderHook(useLanguage, { wrapper });

    act(() => result.current.setLanguage("ar"));

    expect(result.current.direction).toBe("rtl");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("ar");
    expect(document.documentElement).toHaveAttribute("lang", "ar");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(document.title).toBe(result.current.messages.meta.title);
  });

  it("still works when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    const { result } = renderHook(useLanguage, { wrapper });

    act(() => result.current.setLanguage("sv"));

    expect(result.current.language).toBe("sv");
  });
});
