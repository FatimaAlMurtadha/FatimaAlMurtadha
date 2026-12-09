import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../i18n/useLanguage";
import { readPreference, writePreference } from "../../lib/preferenceStorage";
import { AssistantComposer } from "./AssistantComposer";
import { AssistantIcon } from "./AssistantIcon";
import { AssistantMessageList } from "./AssistantMessageList";
import { getAssistantEndpoint } from "./assistantClient";
import { useAssistantChat } from "./useAssistantChat";
import "../../components/ui/Button.css";
import "./AssistantWidget.css";

/** Remembers that the visitor has seen the assistant's first-visit greeting. */
export const ASSISTANT_GREETED_KEY = "assistant-greeted";

/** True on a visitor's first visit: the launcher's spark twinkles to say hello. */
function useFirstVisitGreeting(): boolean {
  const [isFirstVisit] = useState(() => readPreference(ASSISTANT_GREETED_KEY) === null);
  useEffect(() => {
    if (isFirstVisit) writePreference(ASSISTANT_GREETED_KEY, "1");
  }, [isFirstVisit]);
  return isFirstVisit;
}

/** Floating AI assistant. Renders nothing when no backend is configured. */
export function AssistantWidget() {
  const endpoint = getAssistantEndpoint();
  return endpoint === null ? null : <AssistantChat endpoint={endpoint} />;
}

function AssistantChat({ endpoint }: { endpoint: string }) {
  const { language, messages } = useLanguage();
  const { assistant } = messages;
  const chat = useAssistantChat(endpoint, language);
  const [isOpen, setIsOpen] = useState(false);
  const greet = useFirstVisitGreeting();
  const [isExpanded, setIsExpanded] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function startNewConversation() {
    chat.reset();
    inputRef.current?.focus();
  }

  return (
    // Non-modal: the page stays usable (scrolling, reading) while chatting.
    // Clicking the page doesn't close the chat; Escape or the close button does.
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen} modal={false} disablePointerDismissal>
      <Dialog.Trigger
        className={greet ? "assistant-launcher assistant-launcher--greet" : "assistant-launcher"}
        aria-label={assistant.launcherLabel}
      >
        <AssistantIcon className="assistant-launcher__icon" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup
          className={`assistant-panel${isExpanded ? " assistant-panel--expanded" : ""}`}
          initialFocus={inputRef}
        >
          <header className="assistant-panel__header">
            <span className="assistant-panel__avatar" aria-hidden="true">
              <AssistantIcon />
            </span>
            <div className="assistant-panel__heading">
              <Dialog.Title className="assistant-panel__title">{assistant.title}</Dialog.Title>
              <Dialog.Description className="assistant-panel__subtitle">
                {assistant.subtitle}
              </Dialog.Description>
            </div>
            <div className="assistant-panel__actions">
              {chat.entries.length > 0 && (
                <button
                  type="button"
                  className="assistant-panel__action"
                  aria-label={assistant.newConversation}
                  title={assistant.newConversation}
                  onClick={startNewConversation}
                >
                  <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className="assistant-panel__action assistant-panel__expand"
                aria-label={assistant.expand}
                aria-pressed={isExpanded}
                title={assistant.expand}
                onClick={() => setIsExpanded((expanded) => !expanded)}
              >
                <i
                  className={`fa-solid ${isExpanded ? "fa-down-left-and-up-right-to-center" : "fa-up-right-and-down-left-from-center"}`}
                  aria-hidden="true"
                />
              </button>
              <Dialog.Close
                className="assistant-panel__action"
                aria-label={assistant.close}
                title={assistant.close}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </Dialog.Close>
            </div>
          </header>

          <AssistantMessageList
            entries={chat.entries}
            status={chat.status}
            onSuggestion={chat.send}
            onRetry={chat.retry}
          />

          <AssistantComposer
            inputRef={inputRef}
            isSending={chat.status.kind === "sending"}
            onSend={chat.send}
          />
          <p className="assistant-panel__disclaimer">{assistant.disclaimer}</p>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
