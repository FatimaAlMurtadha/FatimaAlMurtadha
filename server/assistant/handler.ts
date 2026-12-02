/**
 * The assistant HTTP endpoint, written against the standard Fetch API
 * (Request in, Response out) so it runs on Cloudflare Workers, other
 * serverless/edge platforms, and the local Vite dev server alike.
 */
import {
  type AssistantErrorCode,
  type AssistantResponse,
  parseAssistantRequest,
} from "../../src/features/assistant/contract";
import type { Language } from "../../src/i18n/languages";
import { type AssistantConfig, type AssistantEnv, readAssistantConfig } from "./config";
import { buildRequestContext, buildSystemPrompt } from "./knowledge";
import { toPlainText } from "./plainText";
import { type AssistantServices, createProvider as defaultCreateProvider } from "./providers";
import { ProviderError, type ProviderErrorKind } from "./providers/types";
import { createRateLimiter } from "./rateLimit";

const MAX_BODY_BYTES = 64 * 1024;

interface HandlerOptions {
  createProvider?: typeof defaultCreateProvider;
  now?: () => number;
  /** Operator-facing log; never receives visitor messages. */
  logError?: (message: string, error?: unknown) => void;
}

export type AssistantHandler = (
  request: Request,
  env: AssistantEnv,
  services?: AssistantServices,
) => Promise<Response>;

/** Provider failure → visitor-facing error code and HTTP status. */
const PROVIDER_ERRORS: Record<ProviderErrorKind, { code: AssistantErrorCode; status: number }> = {
  auth: { code: "not_configured", status: 503 },
  rate_limited: { code: "rate_limited", status: 429 },
  unavailable: { code: "unavailable", status: 503 },
  refused: { code: "refused", status: 422 },
  bad_request: { code: "internal", status: 502 },
  unknown: { code: "internal", status: 502 },
};

export function createAssistantHandler(options: HandlerOptions = {}): AssistantHandler {
  const createProvider = options.createProvider ?? defaultCreateProvider;
  const logError = options.logError ?? ((message, error) => console.error(message, error));
  // One prompt per interface language, built on first use and then reused.
  const systemPrompts = new Map<Language, string>();
  const systemPromptFor = (language: Language) => {
    let prompt = systemPrompts.get(language);
    if (prompt === undefined) {
      prompt = buildSystemPrompt(language);
      systemPrompts.set(language, prompt);
    }
    return prompt;
  };
  // Created on first use, then shared by all requests this instance serves.
  let rateLimiter: ReturnType<typeof createRateLimiter> | undefined;

  return async function handleAssistantRequest(request, env, services = {}) {
    let config: AssistantConfig;
    try {
      config = readAssistantConfig(env);
    } catch (error) {
      logError("Assistant configuration is invalid.", error);
      return json(503, { status: "error", error: "not_configured" });
    }

    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin, config.allowedOrigins);

    if (request.method === "OPTIONS") {
      if (cors === null) return json(403, { status: "error", error: "forbidden_origin" });
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
        },
      });
    }
    // Browsers always send Origin on cross-site POSTs; reject unknown sites.
    if (origin !== null && cors === null) {
      return json(403, { status: "error", error: "forbidden_origin" });
    }
    const respond = (status: number, body: AssistantResponse, extra: HeadersInit = {}) =>
      json(status, body, { ...cors, ...Object.fromEntries(new Headers(extra)) });

    if (request.method !== "POST") {
      return respond(
        405,
        { status: "error", error: "invalid_request" },
        { Allow: "POST, OPTIONS" },
      );
    }
    if (!request.headers.get("Content-Type")?.includes("application/json")) {
      return respond(415, { status: "error", error: "invalid_request" });
    }

    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return respond(413, { status: "error", error: "invalid_request" });
    }
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return respond(400, { status: "error", error: "invalid_request" });
    }
    const assistantRequest = parseAssistantRequest(body);
    if (assistantRequest === null) {
      return respond(400, { status: "error", error: "invalid_request" });
    }

    rateLimiter ??= createRateLimiter({
      ...config.rateLimit,
      ...(options.now && { now: options.now }),
    });
    const limit = rateLimiter.check(clientKey(request));
    if (!limit.allowed) {
      return respond(
        429,
        { status: "error", error: "rate_limited" },
        { "Retry-After": String(limit.retryAfterSeconds) },
      );
    }

    const provider = createProvider(config, services);
    if (provider === null) {
      return respond(503, { status: "error", error: "not_configured" });
    }

    try {
      const reply = await provider.reply({
        system: systemPromptFor(assistantRequest.language),
        context: buildRequestContext(assistantRequest.language),
        messages: assistantRequest.messages,
      });
      return respond(200, {
        status: "ok",
        reply: toPlainText(reply.text),
        ...(reply.emailDraft !== undefined && {
          emailDraft: {
            subject: toPlainText(reply.emailDraft.subject),
            body: toPlainText(reply.emailDraft.body),
          },
        }),
        ...(reply.truncated && { truncated: true }),
      });
    } catch (error) {
      const kind = error instanceof ProviderError ? error.kind : "unknown";
      if (kind === "auth" || kind === "bad_request" || kind === "unknown") {
        logError(`Assistant provider error (${kind}).`, error);
      }
      const mapped = PROVIDER_ERRORS[kind];
      return respond(mapped.status, { status: "error", error: mapped.code });
    }
  };
}

function json(status: number, body: AssistantResponse, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

/** CORS headers for an allowed origin; {} for same-origin/non-browser calls; null if forbidden. */
function corsHeaders(
  origin: string | null,
  allowed: AssistantConfig["allowedOrigins"],
): Record<string, string> | null {
  if (origin === null) return {};
  if (allowed !== "any" && !allowed.includes(origin)) return null;
  return { "Access-Control-Allow-Origin": origin, Vary: "Origin" };
}

/**
 * Who to rate-limit. Cloudflare sets cf-connecting-ip and visitors cannot
 * forge it; x-real-ip is set by the local dev adapter.
 */
function clientKey(request: Request): string {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "anonymous";
}
