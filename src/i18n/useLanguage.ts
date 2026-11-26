import { useContext } from "react";
import { LanguageContext, type LanguageContextValue } from "./LanguageContext";

/** Current language, its text direction, translated messages and a setter. */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (context === null) {
    throw new Error("useLanguage must be used inside <LanguageProvider>.");
  }
  return context;
}

/** Shorthand for components that only need translated text. */
export function useMessages() {
  return useLanguage().messages;
}
