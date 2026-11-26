import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { setSystemPrefersDark } from "../test/systemColorScheme";
import { ThemeProvider } from "./ThemeProvider";
import { THEME_STORAGE_KEY } from "./theme";
import { useTheme } from "./useTheme";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe("ThemeProvider", () => {
  it("follows the OS preference when the visitor has not chosen", () => {
    setSystemPrefersDark(true);
    const { result } = renderHook(useTheme, { wrapper });

    expect(result.current.theme).toBe("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("reacts live to OS preference changes when there is no explicit choice", () => {
    const { result } = renderHook(useTheme, { wrapper });
    expect(result.current.theme).toBe("light");

    act(() => setSystemPrefersDark(true));

    expect(result.current.theme).toBe("dark");
  });

  it("prefers a stored explicit choice over the OS preference", () => {
    setSystemPrefersDark(true);
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    const { result } = renderHook(useTheme, { wrapper });

    expect(result.current.theme).toBe("light");
  });

  it("persists an explicit choice and stops following the OS", () => {
    const { result } = renderHook(useTheme, { wrapper });

    act(() => result.current.setTheme("dark"));
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    act(() => setSystemPrefersDark(false));
    expect(result.current.theme).toBe("dark");
  });
});
