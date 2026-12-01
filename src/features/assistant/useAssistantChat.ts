import { useEffect, useRef, useState } from "react";
import type { Language } from "../../i18n/languages";
import { requestAssistantReply } from "./assistantClient";
import {
  ASSISTANT_LIMITS,
  type AssistantChatMessage,
  type AssistantClientErrorCode,
  type EmailDraft,
} from "./contract";

export interface ChatEntry {
  id: number;
  role: "user" | "assistant";
  text: string;
  emailDraft?: EmailDraft;
  truncated?: boolean;
}

export type ChatStatus =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; code: AssistantClientErrorCode };

/** Conversation → request payload: recent messages only, starting with the visitor. */
function toRequestMessages(entries: readonly ChatEntry[]): AssistantChatMessage[] {
  const recent = entries.slice(-ASSISTANT_LIMITS.maxMessages);
  const firstUser = recent.findIndex((entry) => entry.role === "user");
  return recent.slice(Math.max(firstUser, 0)).map((entry) => ({
    role: entry.role,
    // A draft-only reply has no text; describe it so the model keeps context.
    content:
      entry.text.trim() ||
      (entry.emailDraft ? `[Prepared an email draft: "${entry.emailDraft.subject}"]` : "…"),
  }));
}

/**
 * Chat state and actions. Lives outside the chat panel, so the conversation
 * survives closing and reopening it (it is not persisted across page loads).
 */
export function useAssistantChat(endpoint: string, language: Language) {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [status, setStatus] = useState<ChatStatus>({ kind: "idle" });
  const nextIdRef = useRef(1);
  const inFlightRef = useRef<AbortController | null>(null);

  // Abandon a pending request if the widget unmounts.
  useEffect(() => () => inFlightRef.current?.abort(), []);

  async function requestReply(conversation: readonly ChatEntry[]) {
    inFlightRef.current?.abort();
    const controller = new AbortController();
    inFlightRef.current = controller;
    setStatus({ kind: "sending" });

    let result: Awaited<ReturnType<typeof requestAssistantReply>>;
    try {
      result = await requestAssistantReply(
        endpoint,
        { language, messages: toRequestMessages(conversation) },
        controller.signal,
      );
    } catch {
      return; // aborted by reset/unmount: nothing to show
    }
    if (controller.signal.aborted) return;

    if (result.status === "error") {
      setStatus({ kind: "error", code: result.error });
      return;
    }
    const id = nextIdRef.current++;
    setEntries((current) => [
      ...current,
      {
        id,
        role: "assistant",
        text: result.reply,
        ...(result.emailDraft !== undefined && { emailDraft: result.emailDraft }),
        ...(result.truncated && { truncated: true }),
      },
    ]);
    setStatus({ kind: "idle" });
  }

  function send(text: string) {
    const content = text.trim().slice(0, ASSISTANT_LIMITS.maxMessageLength);
    if (content === "" || status.kind === "sending") return;
    const conversation = [
      ...entries,
      { id: nextIdRef.current++, role: "user" as const, text: content },
    ];
    setEntries(conversation);
    void requestReply(conversation);
  }

  /** Re-sends the conversation after an error (the last entry is the unanswered question). */
  function retry() {
    if (status.kind === "error") void requestReply(entries);
  }

  function reset() {
    inFlightRef.current?.abort();
    setEntries([]);
    setStatus({ kind: "idle" });
  }

  return { entries, status, send, retry, reset };
}
