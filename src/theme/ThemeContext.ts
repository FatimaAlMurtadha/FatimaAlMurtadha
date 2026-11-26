import { createContext } from "react";
import type { Theme } from "./theme";

export interface ThemeContextValue {
  /** The theme currently shown (explicit choice, else the OS preference). */
  theme: Theme;
  /** Set and persist an explicit choice. */
  setTheme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
