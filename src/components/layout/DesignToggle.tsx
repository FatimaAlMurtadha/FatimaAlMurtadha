import { Toggle } from "@base-ui/react/toggle";
import { useMessages } from "../../i18n/useLanguage";
import { useDesign } from "../../theme/useDesign";
import "../ui/ControlButton.css";
import "./DesignToggle.css";

/**
 * "Qamariya design" toggle button, next to the dark-theme toggle:
 * pressed = Qamariya (light through the glass), not pressed = Old Sana'a.
 * Like the theme toggle, it shows the design you would switch to.
 */
export function DesignToggle() {
  const { design, setDesign } = useDesign();
  const messages = useMessages();

  return (
    <Toggle
      pressed={design === "qamariya"}
      onPressedChange={(pressed) => setDesign(pressed ? "qamariya" : "sanaa")}
      className="control-button control-button--icon design-toggle"
    >
      <FanlightIcon />
      <TowerHouseIcon />
      <span className="visually-hidden">{messages.header.qamariyaDesign}</span>
    </Toggle>
  );
}

/** A qamariya fanlight: the Qamariya design. */
function FanlightIcon() {
  return (
    <svg
      className="design-toggle__icon design-toggle__icon--qamariya"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2.5 17.5a9.5 9.5 0 0 1 19 0Z" className="design-toggle__fill" />
      <path d="M2.5 17.5a9.5 9.5 0 0 1 19 0Z M12 17.5V8 M12 17.5 5.3 10.8 M12 17.5l6.7-6.7" />
      <path d="M9 17.5a3 3 0 0 1 6 0" />
      <path d="M2 20.5h20" />
    </svg>
  );
}

/** A Sana'a tower house with arched windows: the Old Sana'a design. */
function TowerHouseIcon() {
  return (
    <svg
      className="design-toggle__icon design-toggle__icon--sanaa"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 21.5V4.5h12v17Z" className="design-toggle__fill" />
      <path d="M6 21.5V4.5h12v17Z M5 4.5h14 M6 11h12" />
      <path d="M8.5 9.5V8a1.5 1.5 0 0 1 3 0v1.5 M12.5 9.5V8a1.5 1.5 0 0 1 3 0v1.5" />
      <path d="M10.5 21.5v-4a1.5 1.5 0 0 1 3 0v4" />
      <path d="M3 21.5h18" />
    </svg>
  );
}
