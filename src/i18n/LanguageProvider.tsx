import { type ReactNode, useEffect, useState } from "react";
import { LanguageContext } from "./LanguageContext";
import {
  applyLanguageToDocument,
  getInitialLanguage,
  LANGUAGE_CONFIG,
  type Language,
  storeLanguage,
} from "./languages";
import { MESSAGES } from "./locales";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const messages = MESSAGES[language];

  // Keep <html lang dir> and the tab title in sync with the selected language.
  useEffect(() => {
    applyLanguageToDocument(language);
    document.title = messages.meta.title;
  }, [language, messages]);

  function setLanguage(next: Language) {
    setLanguageState(next);
    storeLanguage(next);
  }

  return (
    <LanguageContext
      value={{
        language,
        direction: LANGUAGE_CONFIG[language].direction,
        messages,
        setLanguage,
      }}
    >
      {children}
    </LanguageContext>
  );
}
