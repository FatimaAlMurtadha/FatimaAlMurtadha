import { readPreference, writePreference } from "../lib/preferenceStorage";

/**
 * Supported languages. To add one: append its code here, add its config
 * below, create `locales/<code>.ts` typed as `Messages`, and register it in
 * `locales/index.ts`. TypeScript flags every place that is still missing.
 */
export const SUPPORTED_LANGUAGES = ["en", "sv", "ar"] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export type TextDirection = "ltr" | "rtl";

interface LanguageConfig {
  /** Name of the language in that language, e.g. "Svenska". */
  nativeName: string;
  /** Short label shown in the language switcher. */
  shortLabel: string;
  direction: TextDirection;
}

export const LANGUAGE_CONFIG: Record<Language, LanguageConfig> = {
  en: { nativeName: "English", shortLabel: "EN", direction: "ltr" },
  sv: { nativeName: "Svenska", shortLabel: "SV", direction: "ltr" },
  ar: { nativeName: "العربية", shortLabel: "AR", direction: "rtl" },
};

/** English is always the first-visit language, regardless of browser settings. */
export const DEFAULT_LANGUAGE: Language = "en";

export const LANGUAGE_STORAGE_KEY = "language";

export function isLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.some((language) => language === value);
}

export function readStoredLanguage(): Language | null {
  const stored = readPreference(LANGUAGE_STORAGE_KEY);
  return isLanguage(stored) ? stored : null;
}

export function storeLanguage(language: Language): void {
  writePreference(LANGUAGE_STORAGE_KEY, language);
}

export function getInitialLanguage(): Language {
  return readStoredLanguage() ?? DEFAULT_LANGUAGE;
}

/** Sync `<html lang dir>` so the browser, assistive tech and CSS see the right language. */
export function applyLanguageToDocument(language: Language): void {
  const root = document.documentElement;
  root.lang = language;
  root.dir = LANGUAGE_CONFIG[language].direction;
}
