import { type KeyboardEvent, type RefObject, useId, useState } from "react";
import { useMessages } from "../../i18n/useLanguage";
import { ASSISTANT_LIMITS } from "./contract";

interface AssistantComposerProps {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  /** True while a reply is pending: typing stays possible, sending does not. */
  isSending: boolean;
  onSend: (text: string) => void;
}

/** Show the remaining-characters counter only near the limit. */
const COUNTER_THRESHOLD = 200;

export function AssistantComposer({ inputRef, isSending, onSend }: AssistantComposerProps) {
  const { assistant } = useMessages();
  const [text, setText] = useState("");
  const inputId = useId();
  const hintId = useId();
  const remaining = ASSISTANT_LIMITS.maxMessageLength - text.length;
  const canSend = !isSending && text.trim() !== "";

  function submit() {
    if (!canSend) return;
    onSend(text);
    setText("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter adds a line. Ignore Enter while an IME is composing.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form
      className="assistant-composer"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label className="visually-hidden" htmlFor={inputId}>
        {assistant.inputLabel}
      </label>
      <textarea
        id={inputId}
        ref={inputRef}
        className="assistant-composer__input"
        rows={1}
        dir="auto"
        value={text}
        maxLength={ASSISTANT_LIMITS.maxMessageLength}
        placeholder={assistant.inputPlaceholder}
        aria-describedby={hintId}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <span id={hintId} className="visually-hidden">
        {assistant.inputHint}
      </span>
      {remaining <= COUNTER_THRESHOLD && (
        <span className="assistant-composer__counter" aria-live="polite">
          {remaining}
        </span>
      )}
      <button
        type="submit"
        className="assistant-composer__send"
        disabled={!canSend}
        aria-label={assistant.send}
      >
        <i className="fa-solid fa-paper-plane" aria-hidden="true" />
      </button>
    </form>
  );
}
