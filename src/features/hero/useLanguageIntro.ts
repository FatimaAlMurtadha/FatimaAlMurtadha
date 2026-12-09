import { type RefObject, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { type Language, SUPPORTED_LANGUAGES } from "../../i18n/languages";

/** How long each language stays on screen during the intro. */
export const LANGUAGE_INTRO_STEP_MS = 2400;

function clearTimers(timers: RefObject<number[]>): void {
  for (const timer of timers.current) window.clearTimeout(timer);
  timers.current = [];
}

/**
 * Which language the hero name and title show. On page load they play once
 * through the other languages and return to the visitor's own; choosing a
 * language, or preferring reduced motion, ends the intro for good.
 */
export function useLanguageIntro(language: Language): Language {
  const reducedMotion = usePrefersReducedMotion();
  const [introLanguage, setIntroLanguage] = useState<Language | null>(null);
  const initialLanguage = useRef(language);
  const timers = useRef<number[]>([]);

  // Schedule the intro once, on mount.
  useEffect(() => {
    if (reducedMotion) return;
    const start = initialLanguage.current;
    const sequence = [...SUPPORTED_LANGUAGES.filter((code) => code !== start), start];
    timers.current = sequence.map((code, step) =>
      window.setTimeout(
        () => setIntroLanguage(code === start ? null : code),
        LANGUAGE_INTRO_STEP_MS * (step + 1),
      ),
    );
    return () => clearTimers(timers);
  }, [reducedMotion]);

  // The visitor picked a language: stop the intro and show their choice.
  useEffect(() => {
    if (language === initialLanguage.current) return;
    clearTimers(timers);
    setIntroLanguage(null);
  }, [language]);

  return reducedMotion ? language : (introLanguage ?? language);
}
