import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { LANGUAGE_CONFIG, type Language, SUPPORTED_LANGUAGES } from "../../i18n/languages";
import { useLanguage } from "../../i18n/useLanguage";
import "../ui/ControlButton.css";
import "./LanguageSwitcher.css";

/**
 * Single-choice language buttons (Base UI ToggleGroup: aria-pressed state and
 * arrow-key navigation that respects RTL).
 */
export function LanguageSwitcher() {
  const { language, setLanguage, messages } = useLanguage();

  function handleValueChange(values: Language[]) {
    // Pressing the active language again would empty the group; keep the current one.
    const [next] = values;
    if (next !== undefined) setLanguage(next);
  }

  return (
    <ToggleGroup
      value={[language]}
      onValueChange={handleValueChange}
      aria-label={messages.header.languageSwitcher}
      className="language-switcher"
    >
      {SUPPORTED_LANGUAGES.map((code) => (
        <Toggle key={code} value={code} className="control-button language-switcher__option">
          {LANGUAGE_CONFIG[code].shortLabel}
          {/* Full name for assistive tech; visible short label stays part of the name. */}
          <span className="visually-hidden" lang={code}>
            {" "}
            {LANGUAGE_CONFIG[code].nativeName}
          </span>
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
