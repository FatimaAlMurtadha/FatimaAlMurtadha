import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { ThemeContext } from "./ThemeContext";
import {
  applyThemeToDocument,
  getSystemTheme,
  readStoredTheme,
  storeTheme,
  subscribeToSystemTheme,
  type Theme,
} from "./theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  // The OS preference is external state; this re-renders when it changes.
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme);
  const [explicitTheme, setExplicitTheme] = useState<Theme | null>(readStoredTheme);

  // An explicit choice wins; otherwise follow the OS (live).
  const theme = explicitTheme ?? systemTheme;

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  function setTheme(next: Theme) {
    setExplicitTheme(next);
    storeTheme(next);
  }

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}
