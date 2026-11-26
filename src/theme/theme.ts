import { readPreference, writePreference } from "../lib/preferenceStorage";

/**
 * Theme names map 1:1 to `[data-theme="…"]` blocks in `src/styles/tokens.css`.
 * To add a theme: add its name here and a matching token block there.
 */
export const THEMES = ["light", "dark"] as const;

export type Theme = (typeof THEMES)[number];

/**
 * Also read by the inline script in `index.html`, which applies the theme
 * before the first paint. Keep the two in sync (a test checks this).
 */
export const THEME_STORAGE_KEY = "theme";

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme === value);
}

/** The visitor's explicit choice, or null if they never chose. */
export function readStoredTheme(): Theme | null {
  const stored = readPreference(THEME_STORAGE_KEY);
  return isTheme(stored) ? stored : null;
}

export function storeTheme(theme: Theme): void {
  writePreference(THEME_STORAGE_KEY, theme);
}

export function getSystemTheme(): Theme {
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

/** Subscribe to OS light/dark changes; returns an unsubscribe function. */
export function subscribeToSystemTheme(onChange: () => void): () => void {
  const query = window.matchMedia(DARK_SCHEME_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function applyThemeToDocument(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}
