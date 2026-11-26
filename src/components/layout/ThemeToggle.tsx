import { Toggle } from "@base-ui/react/toggle";
import { useMessages } from "../../i18n/useLanguage";
import { useTheme } from "../../theme/useTheme";
import "../ui/ControlButton.css";
import "./ThemeToggle.css";

/** "Dark theme" toggle button: pressed = dark, not pressed = light. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const messages = useMessages();

  return (
    <Toggle
      pressed={theme === "dark"}
      onPressedChange={(pressed) => setTheme(pressed ? "dark" : "light")}
      className="control-button control-button--icon theme-toggle"
    >
      {/* Shows the theme you would switch to. */}
      <i
        className="fa-solid fa-moon theme-toggle__icon theme-toggle__icon--moon"
        aria-hidden="true"
      />
      <i
        className="fa-solid fa-sun theme-toggle__icon theme-toggle__icon--sun"
        aria-hidden="true"
      />
      <span className="visually-hidden">{messages.header.darkTheme}</span>
    </Toggle>
  );
}
