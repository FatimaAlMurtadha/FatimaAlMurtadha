import { createContext } from "react";
import type { Language, TextDirection } from "./languages";
import type { Messages } from "./types";

export interface LanguageContextValue {
  language: Language;
  direction: TextDirection;
  messages: Messages;
  setLanguage: (language: Language) => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
