// @vitest-environment node
import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import {
  type AnthropicProviderOptions,
  createAnthropicProvider,
  toProviderError,
  toProviderReply,
} from "./anthropic";
import { ProviderError } from "./types";

type BetaMessage = Anthropic.Beta.BetaMessage;

function message(
  content: BetaMessage["content"],
  stopReason: BetaMessage["stop_reason"],
): BetaMessage {
  return {
    id: "msg_test",
    type: "message",
    role: "assistant",
    model: "claude-opus-5-5",
    content,
    stop_reason: stopReason,
    stop_sequence: null,
    stop_details: null,
    container: null,
    context_management: null,
    usage: {
      input_tokens: 10,
      output_tokens: 10,
      cache_creation_input_tokens: 0,
      cache_read_input_tokens: 0,
      cache_creation: null,
      server_tool_use: null,
      service_tier: null,
      inference_geo: null,
      iterations: null,
      speed: null,
    },
  } as BetaMessage;
}

const textBlock = (text: string) => ({ type: "text" as const, text, citations: null });

describe("Anthropic provider", () => {
  it("sends model, effort, cached knowledge, the draft tool and refusal fallbacks", async () => {
    const createMessage = vi.fn<NonNullable<AnthropicProviderOptions["createMessage"]>>(async () =>
      message([textBlock("Hello")], "end_turn"),
    );
    const provider = createAnthropicProvider({
      apiKey: "test",
      model: "claude-opus-5-5",
      effort: "low",
      maxTokens: 4096,
      createMessage,
    });

    await provider.reply({
      system: "KNOWLEDGE",
      context: "LANGUAGE",
      messages: [{ role: "user", content: "Hi" }],
    });

    const params = createMessage.mock.calls[0]?.[0];
    expect(params).toMatchObject({
      model: "claude-opus-5-5",
      max_tokens: 4096,
      output_config: { effort: "low" },
      fallbacks: "default",
      betas: ["server-side-fallback-2026-07-01"],
      tool_choice: { type: "auto" },
      messages: [{ role: "user", content: "Hi" }],
    });
    expect(params?.system).toEqual([
      { type: "text", text: "KNOWLEDGE", cache_control: { type: "ephemeral" } },
      { type: "text", text: "LANGUAGE" },
    ]);
    expect(params?.tools?.[0]).toMatchObject({ name: "prepare_email_draft", strict: true });
    expect(params).not.toHaveProperty("thinking");
  });

  it("joins text blocks and extracts a valid email draft", () => {
    const reply = toProviderReply(
      message(
        [
          textBlock("Here is a draft."),
          {
            type: "tool_use",
            id: "toolu_1",
            name: "prepare_email_draft",
            input: { subject: "Job opportunity", body: "Hi Fatima,\nLet's talk." },
          },
        ] as BetaMessage["content"],
        "tool_use",
      ),
    );
    expect(reply).toEqual({
      text: "Here is a draft.",
      emailDraft: { subject: "Job opportunity", body: "Hi Fatima,\nLet's talk." },
      truncated: false,
    });
  });

  it("ignores a malformed draft and flags truncated replies", () => {
    const reply = toProviderReply(
      message(
        [
          textBlock("Partial"),
          { type: "tool_use", id: "toolu_1", name: "prepare_email_draft", input: { subject: 42 } },
        ] as BetaMessage["content"],
        "max_tokens",
      ),
    );
    expect(reply.emailDraft).toBeUndefined();
    expect(reply.truncated).toBe(true);
  });

  it("turns a refusal into a 'refused' error", () => {
    expect(() => toProviderReply(message([], "refusal"))).toThrow(ProviderError);
  });

  it.each([
    [new Anthropic.AuthenticationError(401, undefined, "bad key", new Headers()), "auth"],
    [new Anthropic.RateLimitError(429, undefined, "slow down", new Headers()), "rate_limited"],
    [new Anthropic.BadRequestError(400, undefined, "bad", new Headers()), "bad_request"],
    [new Anthropic.InternalServerError(529, undefined, "overloaded", new Headers()), "unavailable"],
    [new Anthropic.APIConnectionError({ message: "offline" }), "unavailable"],
    [new Error("boom"), "unknown"],
  ])("maps %s to %s", (error, kind) => {
    expect(toProviderError(error).kind).toBe(kind);
  });
});
