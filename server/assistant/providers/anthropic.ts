import Anthropic from "@anthropic-ai/sdk";
import {
  type AssistantProvider,
  EMAIL_DRAFT_TOOL,
  ProviderError,
  type ProviderReply,
  type ProviderRequest,
  parseEmailDraft,
} from "./types";

export interface AnthropicProviderOptions {
  apiKey: string;
  model: string;
  effort: "low" | "medium" | "high";
  /** Hard output cap per reply: bounds cost on a public endpoint. */
  maxTokens: number;
  /** Injectable for tests; defaults to the SDK client. */
  createMessage?: (
    params: Anthropic.Beta.MessageCreateParamsNonStreaming,
  ) => Promise<Anthropic.Beta.BetaMessage>;
}

/** Claude via the official Anthropic SDK. */
export function createAnthropicProvider(options: AnthropicProviderOptions): AssistantProvider {
  const createMessage =
    options.createMessage ??
    ((params) => {
      // One SDK retry: a visitor is waiting, so fail fast and show a retry button instead.
      const client = new Anthropic({ apiKey: options.apiKey, maxRetries: 1, timeout: 45_000 });
      return client.beta.messages.create(params);
    });

  return {
    name: "anthropic",
    async reply(request: ProviderRequest): Promise<ProviderReply> {
      let message: Anthropic.Beta.BetaMessage;
      try {
        message = await createMessage({
          model: options.model,
          max_tokens: options.maxTokens,
          // Thinking stays adaptive (the default); chat needs little of it.
          output_config: { effort: options.effort },
          // On a policy decline, the API retries on its default fallback model.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [
            // The knowledge block is identical for every visitor: cache it.
            { type: "text", text: request.system, cache_control: { type: "ephemeral" } },
            { type: "text", text: request.context },
          ],
          tools: [
            {
              name: EMAIL_DRAFT_TOOL.name,
              description: EMAIL_DRAFT_TOOL.description,
              input_schema: EMAIL_DRAFT_TOOL.inputSchema,
              strict: true,
            },
          ],
          tool_choice: { type: "auto" },
          messages: request.messages,
        });
      } catch (error) {
        throw toProviderError(error);
      }
      return toProviderReply(message);
    },
  };
}

/** Maps a Claude response to the provider-neutral reply. */
export function toProviderReply(message: Anthropic.Beta.BetaMessage): ProviderReply {
  if (message.stop_reason === "refusal") {
    throw new ProviderError("refused", "The model declined to answer.");
  }

  const textParts: string[] = [];
  let emailDraft: ProviderReply["emailDraft"];
  for (const block of message.content) {
    if (block.type === "text") textParts.push(block.text);
    // The draft is returned to the visitor as-is; no tool result is sent back,
    // because the visitor (not the model) decides what happens next.
    if (block.type === "tool_use" && block.name === EMAIL_DRAFT_TOOL.name) {
      emailDraft = parseEmailDraft(block.input);
    }
  }

  return {
    text: textParts.join("\n\n").trim(),
    ...(emailDraft !== undefined && { emailDraft }),
    truncated: message.stop_reason === "max_tokens",
  };
}

/** Typed SDK errors, most specific first. */
export function toProviderError(error: unknown): ProviderError {
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError
  ) {
    return new ProviderError("auth", "The AI provider rejected the API key.", { cause: error });
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new ProviderError("rate_limited", "The AI provider is rate limiting.", { cause: error });
  }
  if (error instanceof Anthropic.BadRequestError) {
    // Includes an exhausted credit balance; the operator sees details in the logs.
    return new ProviderError("bad_request", "The AI provider rejected the request.", {
      cause: error,
    });
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new ProviderError("unavailable", "Could not reach the AI provider.", { cause: error });
  }
  if (error instanceof Anthropic.APIError && (error.status ?? 0) >= 500) {
    return new ProviderError("unavailable", "The AI provider is unavailable.", { cause: error });
  }
  return new ProviderError("unknown", "Unexpected AI provider error.", { cause: error });
}
