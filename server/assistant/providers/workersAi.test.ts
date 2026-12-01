// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { ProviderError } from "./types";
import {
  createWorkersAiProvider,
  createWorkersAiRestRunner,
  isWorkersAiRunner,
  toProviderError,
  toProviderReply,
  WorkersAiHttpError,
  type WorkersAiRunner,
} from "./workersAi";

const MODEL = "@cf/zai-org/glm-4.7-flash";

/** GLM-4.7-flash output shape (OpenAI chat completions), per Cloudflare's schema. */
function completion(message: Record<string, unknown>, finishReason = "stop") {
  return {
    id: "chatcmpl-test",
    object: "chat.completion",
    model: MODEL,
    choices: [
      { index: 0, message: { role: "assistant", ...message }, finish_reason: finishReason },
    ],
    usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  };
}

const REQUEST = {
  system: "KNOWLEDGE",
  context: "LANGUAGE",
  messages: [{ role: "user" as const, content: "Hi" }],
};

describe("Workers AI provider", () => {
  it("sends the chat, the email tool and a token cap, with reasoning turned off", async () => {
    const run = vi.fn<WorkersAiRunner["run"]>(async () => completion({ content: "Hello" }));
    const provider = createWorkersAiProvider({ runner: { run }, model: MODEL, maxTokens: 1024 });

    const reply = await provider.reply(REQUEST);

    expect(reply).toEqual({ text: "Hello", truncated: false });
    const [model, input] = run.mock.calls[0] ?? [];
    expect(model).toBe(MODEL);
    expect(input).toMatchObject({
      messages: [
        { role: "system", content: "KNOWLEDGE\n\nLANGUAGE" },
        { role: "user", content: "Hi" },
      ],
      max_completion_tokens: 1024,
      tool_choice: "auto",
      chat_template_kwargs: { enable_thinking: false },
    });
    expect(input?.tools).toEqual([
      expect.objectContaining({
        type: "function",
        function: expect.objectContaining({ name: "prepare_email_draft" }),
      }),
    ]);
  });

  it("reads an email draft from a tool call with JSON-string arguments", () => {
    const reply = toProviderReply(
      completion(
        {
          content: null,
          tool_calls: [
            {
              id: "call_1",
              type: "function",
              function: {
                name: "prepare_email_draft",
                arguments: JSON.stringify({ subject: "Job opportunity", body: "Hi Fatima" }),
              },
            },
          ],
        },
        "tool_calls",
      ),
    );
    expect(reply).toEqual({
      text: "",
      emailDraft: { subject: "Job opportunity", body: "Hi Fatima" },
      truncated: false,
    });
  });

  it("ignores malformed tool arguments instead of failing", () => {
    const reply = toProviderReply(
      completion({
        content: "Sure.",
        tool_calls: [
          { type: "function", function: { name: "prepare_email_draft", arguments: "{oops" } },
        ],
      }),
    );
    expect(reply.text).toBe("Sure.");
    expect(reply.emailDraft).toBeUndefined();
  });

  it("flags truncated replies and hides leaked reasoning", () => {
    const reply = toProviderReply(completion({ content: "<think>plan</think>Answer" }, "length"));
    expect(reply).toEqual({ text: "Answer", truncated: true });
  });

  it("treats filtered output as a refusal", () => {
    expect(() => toProviderReply(completion({ content: null }, "content_filter"))).toThrow(
      ProviderError,
    );
  });

  it("also accepts the older Workers AI { response, tool_calls } shape", () => {
    const reply = toProviderReply({
      response: "Hello",
      tool_calls: [{ name: "prepare_email_draft", arguments: { subject: "S", body: "B" } }],
    });
    expect(reply).toEqual({
      text: "Hello",
      emailDraft: { subject: "S", body: "B" },
      truncated: false,
    });
  });

  it("rejects an unexpected output shape", () => {
    expect(() => toProviderReply({ nothing: true })).toThrow(ProviderError);
  });

  it("reports binding failures (e.g. daily allowance used up) as unavailable", async () => {
    const provider = createWorkersAiProvider({
      runner: { run: () => Promise.reject(new Error("quota")) },
      model: MODEL,
      maxTokens: 1024,
    });
    await expect(provider.reply(REQUEST)).rejects.toMatchObject({ kind: "unavailable" });
  });

  it.each([
    [401, "auth"],
    [403, "auth"],
    [429, "rate_limited"],
    [503, "unavailable"],
    [400, "bad_request"],
  ])("maps REST status %i to %s", (status, kind) => {
    expect(toProviderError(new WorkersAiHttpError(status, "x")).kind).toBe(kind);
  });

  it("recognises the AI binding", () => {
    expect(isWorkersAiRunner({ run: async () => ({}) })).toBe(true);
    expect(isWorkersAiRunner("AI")).toBe(false);
    expect(isWorkersAiRunner(undefined)).toBe(false);
  });
});

describe("Workers AI REST runner (local development)", () => {
  it("posts to the account's model URL with the token and unwraps `result`", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () =>
      Response.json({ success: true, errors: [], result: completion({ content: "Hi" }) }),
    );
    const runner = createWorkersAiRestRunner({ accountId: "acc123", apiToken: "tok", fetchImpl });

    const output = await runner.run(MODEL, { messages: [] });

    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe(
      "https://api.cloudflare.com/client/v4/accounts/acc123/ai/run/@cf/zai-org/glm-4.7-flash",
    );
    expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer tok");
    expect(toProviderReply(output).text).toBe("Hi");
  });

  it("includes Cloudflare's explanation in the error", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () =>
      Response.json(
        {
          success: false,
          errors: [{ code: 7003, message: "Could not route to /client/v4/accounts/x" }],
        },
        { status: 404 },
      ),
    );
    const runner = createWorkersAiRestRunner({ accountId: "x", apiToken: "t", fetchImpl });

    await expect(runner.run(MODEL, {})).rejects.toThrow(
      "Workers AI REST API returned 404: [7003] Could not route to /client/v4/accounts/x.",
    );
  });

  it("throws an error carrying the HTTP status", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () =>
      Response.json({ success: false }, { status: 401 }),
    );
    const runner = createWorkersAiRestRunner({ accountId: "a", apiToken: "bad", fetchImpl });

    await expect(runner.run(MODEL, {})).rejects.toMatchObject({ status: 401 });
  });
});
