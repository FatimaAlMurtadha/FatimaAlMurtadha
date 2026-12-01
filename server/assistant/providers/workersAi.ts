/**
 * Cloudflare Workers AI provider (default model: GLM-4.7-flash).
 *
 * In the deployed Worker it uses the `AI` binding from wrangler.toml, so no
 * API key exists at all. For `yarn dev` (outside Cloudflare) it can use the
 * Workers AI REST API with WORKERS_AI_ACCOUNT_ID + WORKERS_AI_API_TOKEN from
 * .env.local instead.
 */
import {
  type AssistantProvider,
  EMAIL_DRAFT_TOOL,
  ProviderError,
  type ProviderReply,
  type ProviderRequest,
  parseEmailDraft,
} from "./types";

/** The part of Cloudflare's `Ai` binding (`env.AI`) this provider uses. */
export interface WorkersAiRunner {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

export function isWorkersAiRunner(value: unknown): value is WorkersAiRunner {
  return (
    typeof value === "object" && value !== null && "run" in value && typeof value.run === "function"
  );
}

/** A failed call to the Workers AI REST API (local development). */
export class WorkersAiHttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "WorkersAiHttpError";
    this.status = status;
  }
}

/** Calls Workers AI over HTTPS; used when there is no `AI` binding (local dev). */
export function createWorkersAiRestRunner(options: {
  accountId: string;
  apiToken: string;
  fetchImpl?: typeof fetch;
}): WorkersAiRunner {
  const fetchImpl = options.fetchImpl ?? fetch;
  return {
    async run(model, input) {
      const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(options.accountId)}/ai/run/${model}`;
      const response = await fetchImpl(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${options.apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(45_000),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new WorkersAiHttpError(
          response.status,
          `Workers AI REST API returned ${response.status}${describeApiErrors(body)}.`,
        );
      }
      // The REST API wraps the model output as { result, success, errors }.
      return isRecord(body) && "result" in body ? body.result : body;
    },
  };
}

/**
 * Cloudflare's own explanation, e.g. `: [7003] Could not route to …`. These
 * messages describe the request URL/credentials, never the visitor's text.
 */
function describeApiErrors(body: unknown): string {
  if (!isRecord(body) || !Array.isArray(body.errors)) return "";
  const details = body.errors
    .filter(isRecord)
    .map((error) => `[${String(error.code ?? "?")}] ${String(error.message ?? "")}`.trim());
  return details.length > 0 ? `: ${details.join("; ")}` : "";
}

export interface WorkersAiProviderOptions {
  runner: WorkersAiRunner;
  model: string;
  /** Hard output cap per reply; keeps usage within the free daily allowance. */
  maxTokens: number;
}

export function createWorkersAiProvider(options: WorkersAiProviderOptions): AssistantProvider {
  return {
    name: "workers-ai",
    async reply(request: ProviderRequest): Promise<ProviderReply> {
      let output: unknown;
      try {
        output = await options.runner.run(options.model, {
          messages: [
            { role: "system", content: `${request.system}\n\n${request.context}` },
            ...request.messages,
          ],
          max_completion_tokens: options.maxTokens,
          // The default (1) favours varied word choice; factual Q&A in Swedish
          // and Arabic stays more accurate with less randomness.
          temperature: 0.3,
          tools: [
            {
              type: "function",
              function: {
                name: EMAIL_DRAFT_TOOL.name,
                description: EMAIL_DRAFT_TOOL.description,
                parameters: EMAIL_DRAFT_TOOL.inputSchema,
              },
            },
          ],
          tool_choice: "auto",
          parallel_tool_calls: false,
          // GLM reasons by default. Portfolio Q&A doesn't need it, and the
          // reasoning tokens would use up the free daily allowance faster.
          chat_template_kwargs: { enable_thinking: false },
        });
      } catch (error) {
        throw toProviderError(error);
      }
      return toProviderReply(output);
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Tool arguments arrive as a JSON string (OpenAI style) or, on some models, as an object. */
function readToolArguments(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function findEmailDraft(toolCalls: unknown): ProviderReply["emailDraft"] {
  if (!Array.isArray(toolCalls)) return undefined;
  for (const call of toolCalls) {
    if (!isRecord(call)) continue;
    // OpenAI style: { function: { name, arguments } }; older models: { name, arguments }.
    const fn = isRecord(call.function) ? call.function : call;
    if (fn.name === EMAIL_DRAFT_TOOL.name) {
      return parseEmailDraft(readToolArguments(fn.arguments));
    }
  }
  return undefined;
}

/** Some reasoning models leak their thinking as <think>…</think>; never show it. */
function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

/**
 * Maps the model output to the provider-neutral reply. GLM-4.7-flash answers in
 * the OpenAI chat-completions shape; the older `{ response, tool_calls }` shape
 * of other Workers AI models is accepted too, in case AI_MODEL is changed.
 */
export function toProviderReply(output: unknown): ProviderReply {
  if (!isRecord(output)) {
    throw new ProviderError("unknown", "Unexpected Workers AI response.");
  }

  const choice = Array.isArray(output.choices) ? output.choices[0] : undefined;
  if (isRecord(choice) && isRecord(choice.message)) {
    const { message } = choice;
    const text = stripThinking(typeof message.content === "string" ? message.content : "");
    const emailDraft = findEmailDraft(message.tool_calls);
    if (choice.finish_reason === "content_filter" && text === "" && emailDraft === undefined) {
      throw new ProviderError("refused", "The model's output was filtered.");
    }
    return {
      text,
      ...(emailDraft !== undefined && { emailDraft }),
      truncated: choice.finish_reason === "length",
    };
  }

  if (typeof output.response === "string" || Array.isArray(output.tool_calls)) {
    const emailDraft = findEmailDraft(output.tool_calls);
    return {
      text: stripThinking(typeof output.response === "string" ? output.response : ""),
      ...(emailDraft !== undefined && { emailDraft }),
      truncated: false,
    };
  }

  throw new ProviderError("unknown", "Unexpected Workers AI response.");
}

/**
 * The binding throws plain errors (e.g. when the free daily allowance is used
 * up); without a typed error to inspect, they count as "unavailable".
 * REST errors carry an HTTP status.
 */
export function toProviderError(error: unknown): ProviderError {
  if (error instanceof WorkersAiHttpError) {
    if (error.status === 401 || error.status === 403) {
      return new ProviderError("auth", "Workers AI rejected the API token.", { cause: error });
    }
    if (error.status === 429) {
      return new ProviderError("rate_limited", "Workers AI is rate limiting.", { cause: error });
    }
    if (error.status >= 500) {
      return new ProviderError("unavailable", "Workers AI is unavailable.", { cause: error });
    }
    return new ProviderError("bad_request", "Workers AI rejected the request.", { cause: error });
  }
  return new ProviderError("unavailable", "Workers AI call failed.", { cause: error });
}
