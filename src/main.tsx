// Global styles first so component styles (imported by components) come after them.
import "./styles/global.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import { AppProviders } from "./app/AppProviders";
import { applyLanguageToDocument, getInitialLanguage } from "./i18n/languages";
import { MESSAGES } from "./i18n/locales";

// Set <html lang dir> and the tab title before the first render, so a returning
// Arabic visitor never sees a left-to-right frame or an English title.
const initialLanguage = getInitialLanguage();
applyLanguageToDocument(initialLanguage);
document.title = MESSAGES[initialLanguage].meta.title;

const rootElement = document.getElementById("root");
if (rootElement === null) {
  throw new Error('Missing <div id="root"> in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
);
