/**
 * The HTTP contract between the chat UI and the assistant backend
 * (server/assistant). Shared by both sides, so it stays plain TypeScript:
 * no React, no browser or server APIs.
 */
import { type Language, SUPPORTED_LANGUAGES } from "../../i18n/languages";

export const ASSISTANT_LIMITS = {
  /** Most recent messages sent per request (older ones are dropped client-side). */
  maxMessages: 20,
  /** Maximum characters in a single message. */
  maxMessageLength: 1500,
} as const;

export interface AssistantChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantRequest {
  /** The visitor's interface language; replies follow the visitor's own language. */
  language: Language;
  /** Conversation so far, oldest first; starts and ends with a user message. */
  messages: AssistantChatMessage[];
}

/** An email the assistant prepared; the visitor reviews it and sends it themselves. */
export interface EmailDraft {
  subject: string;
  body: string;
}

export type AssistantErrorCode =
  | "invalid_request"
  | "forbidden_origin"
  | "rate_limited"
  | "not_configured"
  | "unavailable"
  | "refused"
  | "internal";

/** Errors the browser can see: the server's codes plus "could not reach it". */
export type AssistantClientErrorCode = AssistantErrorCode | "network";

export type AssistantResponse =
  | { status: "ok"; reply: string; emailDraft?: EmailDraft; truncated?: boolean }
  | { status: "error"; error: AssistantErrorCode };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseMessage(value: unknown): AssistantChatMessage | null {
  if (!isRecord(value)) return null;
  const { role, content } = value;
  if (role !== "user" && role !== "assistant") return null;
  if (typeof content !== "string") return null;
  const trimmed = content.trim();
  if (trimmed === "" || trimmed.length > ASSISTANT_LIMITS.maxMessageLength) return null;
  return { role, content: trimmed };
}

/**
 * Validates an untrusted request body. Returns null when anything is off:
 * unknown language, too many/long/empty messages, or a conversation that
 * does not start and end with the visitor.
 */
export function parseAssistantRequest(value: unknown): AssistantRequest | null {
  if (!isRecord(value)) return null;
  const { language, messages } = value;

  const knownLanguage = SUPPORTED_LANGUAGES.find((code) => code === language);
  if (knownLanguage === undefined) return null;
  if (!Array.isArray(messages) || messages.length === 0) return null;
  if (messages.length > ASSISTANT_LIMITS.maxMessages) return null;

  const parsed: AssistantChatMessage[] = [];
  for (const message of messages) {
    const valid = parseMessage(message);
    if (valid === null) return null;
    parsed.push(valid);
  }
  if (parsed[0]?.role !== "user" || parsed.at(-1)?.role !== "user") return null;

  return { language: knownLanguage, messages: parsed };
}
