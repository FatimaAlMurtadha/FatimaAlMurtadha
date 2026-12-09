import { DirectionProvider } from "@base-ui/react/direction-provider";
import type { ReactNode } from "react";
import { LanguageProvider } from "../i18n/LanguageProvider";
import { useLanguage } from "../i18n/useLanguage";
import { DesignProvider } from "../theme/DesignProvider";
import { ThemeProvider } from "../theme/ThemeProvider";

/** Application-wide state: theme (light/dark), design and language are independent of each other. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <DesignProvider>
        <LanguageProvider>
          <BaseUiDirection>{children}</BaseUiDirection>
        </LanguageProvider>
      </DesignProvider>
    </ThemeProvider>
  );
}

/** Tells Base UI components (e.g. arrow-key navigation) about RTL. */
function BaseUiDirection({ children }: { children: ReactNode }) {
  const { direction } = useLanguage();
  return <DirectionProvider direction={direction}>{children}</DirectionProvider>;
}
