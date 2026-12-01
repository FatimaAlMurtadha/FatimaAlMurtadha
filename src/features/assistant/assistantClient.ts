import type {
  AssistantClientErrorCode,
  AssistantErrorCode,
  AssistantRequest,
  AssistantResponse,
  EmailDraft,
} from "./contract";

/**
 * Where the assistant API lives, or null when it isn't deployed (the
 * assistant is then not shown). Set VITE_ASSISTANT_API_URL at build time;
 * `yarn dev` falls back to the local endpoint served by vite.config.ts.
 */
export function getAssistantEndpoint(): string | null {
  const configured = import.meta.env.VITE_ASSISTANT_API_URL?.trim();
  if (configured) return configured;
  return import.meta.env.DEV ? "/api/assistant" : null;
}

export type AssistantResult =
  | { status: "ok"; reply: string; emailDraft?: EmailDraft; truncated: boolean }
  | { status: "error"; error: AssistantClientErrorCode };

/** Thinking models can take a while; after this the visitor gets a retry option. */
const REQUEST_TIMEOUT_MS = 60_000;

const SERVER_ERROR_CODES: readonly AssistantErrorCode[] = [
  "invalid_request",
  "forbidden_origin",
  "rate_limited",
  "not_configured",
  "unavailable",
  "refused",
  "internal",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Narrows an untrusted JSON body to the contract. */
function readResponse(value: unknown): AssistantResponse | null {
  if (!isRecord(value)) return null;
  if (value.status === "ok" && typeof value.reply === "string") {
    const draft = value.emailDraft;
    const emailDraft =
      isRecord(draft) && typeof draft.subject === "string" && typeof draft.body === "string"
        ? { subject: draft.subject, body: draft.body }
        : undefined;
    return {
      status: "ok",
      reply: value.reply,
      ...(emailDraft !== undefined && { emailDraft }),
      truncated: value.truncated === true,
    };
  }
  if (value.status === "error") {
    const code = SERVER_ERROR_CODES.find((known) => known === value.error);
    return { status: "error", error: code ?? "internal" };
  }
  return null;
}

/**
 * Sends the conversation and returns the reply or a typed error.
 * Rejects only with an AbortError when `signal` is aborted by the caller.
 */
export async function requestAssistantReply(
  endpoint: string,
  request: AssistantRequest,
  signal: AbortSignal,
): Promise<AssistantResult> {
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
    });
  } catch (error) {
    if (signal.aborted) throw error;
    // Offline, DNS, CORS failure or timeout: all look the same to the visitor.
    return { status: "error", error: "network" };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { status: "error", error: response.ok ? "internal" : "unavailable" };
  }
  const parsed = readResponse(body);
  if (parsed === null) return { status: "error", error: "internal" };
  if (parsed.status === "error") return parsed;
  if (parsed.reply.trim() === "" && parsed.emailDraft === undefined) {
    return { status: "error", error: "internal" };
  }
  return { ...parsed, truncated: parsed.truncated === true };
}
