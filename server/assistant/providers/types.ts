import type { AssistantChatMessage, EmailDraft } from "../../../src/features/assistant/contract";

/**
 * The only thing the rest of the backend knows about an AI provider.
 * To support another provider, implement this interface in a new file and
 * register it in ./index.ts — the HTTP handler and the chat UI stay unchanged.
 */
export interface AssistantProvider {
  readonly name: string;
  reply(request: ProviderRequest): Promise<ProviderReply>;
}

export interface ProviderRequest {
  /** Stable instructions + portfolio knowledge (cache-friendly). */
  system: string;
  /** Per-request context, e.g. the visitor's interface language. */
  context: string;
  messages: AssistantChatMessage[];
}

export interface ProviderReply {
  text: string;
  emailDraft?: EmailDraft;
  /** True when the reply was cut off by the output limit. */
  truncated: boolean;
}

/** Provider failures the handler knows how to explain to visitors. */
export type ProviderErrorKind =
  | "auth" // missing/invalid key or permissions — an operator problem
  | "rate_limited" // the provider is throttling us
  | "unavailable" // provider down, overloaded, timeout or network failure
  | "refused" // the model declined to answer
  | "bad_request" // our request was rejected (a bug on our side)
  | "unknown";

export class ProviderError extends Error {
  readonly kind: ProviderErrorKind;

  constructor(kind: ProviderErrorKind, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ProviderError";
    this.kind = kind;
  }
}

/**
 * Tool definition offered to the model so it can hand back an email draft
 * (provider-neutral JSON Schema; each provider maps it to its own format).
 */
export const EMAIL_DRAFT_TOOL = {
  name: "prepare_email_draft",
  description:
    "Prepare an email from the visitor to Fatima. Use it only when the visitor wants to contact her and has said what the message is about. The visitor reviews the draft and sends it from their own email app; nothing is sent automatically.",
  inputSchema: {
    type: "object",
    properties: {
      subject: { type: "string", description: "Short subject line in the visitor's language." },
      body: {
        type: "string",
        description:
          "Email body written in the visitor's voice and language, using only details the visitor provided. Sign with the visitor's name only if they gave it.",
      },
    },
    required: ["subject", "body"],
    additionalProperties: false,
  },
} as const;

/** Validates a tool input coming back from a model. */
export function parseEmailDraft(input: unknown): EmailDraft | undefined {
  if (typeof input !== "object" || input === null) return undefined;
  const subject = "subject" in input ? input.subject : undefined;
  const body = "body" in input ? input.body : undefined;
  if (typeof subject !== "string" || typeof body !== "string") return undefined;
  if (subject.trim() === "" || body.trim() === "") return undefined;
  return { subject: subject.trim().slice(0, 200), body: body.trim().slice(0, 4000) };
}
