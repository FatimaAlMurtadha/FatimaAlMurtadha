import { useEffect, useRef, useState } from "react";
import { useMessages } from "../../i18n/useLanguage";
import { EmailDraftCard } from "./EmailDraftCard";
import type { ChatEntry, ChatStatus } from "./useAssistantChat";

interface AssistantMessageListProps {
  entries: readonly ChatEntry[];
  status: ChatStatus;
  onSuggestion: (question: string) => void;
  onRetry: () => void;
}

/** Within this distance of the end, the list counts as "at the bottom". */
const NEAR_BOTTOM_PX = 48;

export function AssistantMessageList({
  entries,
  status,
  onSuggestion,
  onRetry,
}: AssistantMessageListProps) {
  const { assistant } = useMessages();
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Follow new messages only while the visitor is at the bottom; if they
  // scrolled up to re-read something, offer a "jump to latest" button instead.
  const followLatestRef = useRef(true);
  const [showJump, setShowJump] = useState(false);

  function scrollToLatest(behavior: ScrollBehavior) {
    const scroller = scrollerRef.current;
    if (scroller === null) return;
    scroller.scrollTo({ top: scroller.scrollHeight, behavior });
  }

  function handleScroll() {
    const scroller = scrollerRef.current;
    if (scroller === null) return;
    const distance = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    followLatestRef.current = distance < NEAR_BOTTOM_PX;
    setShowJump(!followLatestRef.current);
  }

  // New content (a message, the typing indicator or an error) changes the DOM
  // height; keep the newest content in view when the visitor is following along.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when content changes
  useEffect(() => {
    if (followLatestRef.current) scrollToLatest("auto");
  }, [entries.length, status.kind]);

  return (
    <div className="assistant-messages">
      <div className="assistant-messages__scroller" ref={scrollerRef} onScroll={handleScroll}>
        <div className="assistant-message assistant-message--assistant">
          <p dir="auto">{assistant.welcome}</p>
        </div>

        {entries.length === 0 && (
          <ul className="assistant-suggestions">
            {assistant.suggestions.map((question) => (
              <li key={question}>
                <button
                  type="button"
                  className="assistant-suggestions__button"
                  onClick={() => onSuggestion(question)}
                >
                  {question}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* role="log": screen readers announce new messages politely. */}
        <ol className="assistant-messages__log" role="log" aria-label={assistant.title}>
          {entries.map((entry) => (
            <li key={entry.id} className={`assistant-message assistant-message--${entry.role}`}>
              <span className="visually-hidden">
                {entry.role === "user" ? assistant.visitorLabel : assistant.assistantLabel}{" "}
              </span>
              {entry.text !== "" ? (
                <p dir="auto">{entry.text}</p>
              ) : (
                entry.emailDraft !== undefined && <p>{assistant.emailDraft.intro}</p>
              )}
              {entry.emailDraft !== undefined && <EmailDraftCard draft={entry.emailDraft} />}
              {entry.truncated === true && (
                <p className="assistant-message__note">{assistant.truncated}</p>
              )}
            </li>
          ))}
        </ol>

        {status.kind === "sending" && (
          <div className="assistant-typing" role="status">
            <span className="assistant-typing__dot" aria-hidden="true" />
            <span className="assistant-typing__dot" aria-hidden="true" />
            <span className="assistant-typing__dot" aria-hidden="true" />
            <span className="visually-hidden">{assistant.typing}</span>
          </div>
        )}

        {status.kind === "error" && (
          <div className="assistant-error" role="alert">
            <p>{assistant.errors[status.code]}</p>
            {status.code !== "not_configured" && status.code !== "forbidden_origin" && (
              <button type="button" className="assistant-error__retry" onClick={onRetry}>
                {assistant.retry}
              </button>
            )}
          </div>
        )}
      </div>

      {showJump && (
        <button
          type="button"
          className="assistant-messages__jump"
          onClick={() => scrollToLatest("smooth")}
        >
          <i className="fa-solid fa-arrow-down" aria-hidden="true" /> {assistant.jumpToLatest}
        </button>
      )}
    </div>
  );
}
