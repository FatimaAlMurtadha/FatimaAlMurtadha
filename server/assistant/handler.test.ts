// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { AssistantEnv } from "./config";
import { createAssistantHandler } from "./handler";
import { createMockProvider } from "./providers/mock";
import { type AssistantProvider, ProviderError } from "./providers/types";

const SITE = "https://fatimaalmurtadha.github.io";
const ENV: AssistantEnv = { AI_PROVIDER: "mock", ALLOWED_ORIGINS: SITE };

function chatRequest(
  body: unknown,
  init: { origin?: string | null; ip?: string; contentType?: string } = {},
) {
  const headers = new Headers({ "Content-Type": init.contentType ?? "application/json" });
  if (init.origin !== null) headers.set("Origin", init.origin ?? SITE);
  headers.set("cf-connecting-ip", init.ip ?? "203.0.113.1");
  return new Request("https://api.example/api/assistant", {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const QUESTION = { language: "en", messages: [{ role: "user", content: "What does she do?" }] };

function failingProvider(error: unknown): AssistantProvider {
  return { name: "failing", reply: () => Promise.reject(error) };
}

describe("assistant handler", () => {
  it("answers a valid question with CORS headers for the allowed site", async () => {
    const handle = createAssistantHandler();
    const response = await handle(chatRequest(QUESTION), ENV);

    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(SITE);
    const body = await response.json();
    expect(body.status).toBe("ok");
    expect(body.reply).toContain("What does she do?");
  });

  it("passes the portfolio knowledge and the visitor language to the provider", async () => {
    const reply = vi.fn(createMockProvider().reply);
    const handle = createAssistantHandler({ createProvider: () => ({ name: "spy", reply }) });

    await handle(chatRequest({ ...QUESTION, language: "ar" }), ENV);

    const request = reply.mock.calls[0]?.[0];
    expect(request?.system).toContain("PORTFOLIO FACTS (in Arabic)");
    expect(request?.system).toContain("https://github.com/arbazshah52/E-commerce-ML");
    expect(request?.system).toContain("sukaina77150@gmail.com");
    expect(request?.context).toContain("العربية");
  });

  it("answers CORS preflight for allowed sites and rejects other sites", async () => {
    const handle = createAssistantHandler();
    const preflight = (origin: string) =>
      handle(
        new Request("https://api.example/api/assistant", {
          method: "OPTIONS",
          headers: { Origin: origin },
        }),
        ENV,
      );

    const allowed = await preflight(SITE);
    expect(allowed.status).toBe(204);
    expect(allowed.headers.get("Access-Control-Allow-Methods")).toContain("POST");

    expect((await preflight("https://evil.example")).status).toBe(403);
    expect(
      (await handle(chatRequest(QUESTION, { origin: "https://evil.example" }), ENV)).status,
    ).toBe(403);
  });

  it.each([
    ["malformed JSON", "{not json", 400],
    ["unknown language", { ...QUESTION, language: "fr" }, 400],
    [
      "conversation ending with the assistant",
      {
        language: "en",
        messages: [
          { role: "user", content: "Hi" },
          { role: "assistant", content: "Hello" },
        ],
      },
      400,
    ],
    ["empty message", { language: "en", messages: [{ role: "user", content: "   " }] }, 400],
    [
      "overlong message",
      { language: "en", messages: [{ role: "user", content: "x".repeat(1501) }] },
      400,
    ],
  ])("rejects %s", async (_label, body, status) => {
    const response = await createAssistantHandler()(chatRequest(body), ENV);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ status: "error", error: "invalid_request" });
  });

  it("rejects non-JSON content types and other methods", async () => {
    const handle = createAssistantHandler();
    expect((await handle(chatRequest(QUESTION, { contentType: "text/plain" }), ENV)).status).toBe(
      415,
    );
    const get = new Request("https://api.example/api/assistant", { headers: { Origin: SITE } });
    expect((await handle(get, ENV)).status).toBe(405);
  });

  it("rate-limits each visitor separately and says when to retry", async () => {
    const handle = createAssistantHandler({ now: () => 1_000_000 });
    const env = { ...ENV, RATE_LIMIT_REQUESTS: "2" };

    expect((await handle(chatRequest(QUESTION), env)).status).toBe(200);
    expect((await handle(chatRequest(QUESTION), env)).status).toBe(200);
    const limited = await handle(chatRequest(QUESTION), env);
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThan(0);

    expect((await handle(chatRequest(QUESTION, { ip: "198.51.100.7" }), env)).status).toBe(200);
  });

  it("reports 'not configured' when the API key is missing", async () => {
    const response = await createAssistantHandler()(chatRequest(QUESTION), {
      ALLOWED_ORIGINS: SITE,
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: "error", error: "not_configured" });
  });

  it("reports 'not configured' for invalid settings, without crashing", async () => {
    const logError = vi.fn();
    const response = await createAssistantHandler({ logError })(chatRequest(QUESTION), {
      ...ENV,
      AI_EFFORT: "extreme",
    });
    expect(response.status).toBe(503);
    expect(logError).toHaveBeenCalled();
  });

  it.each([
    ["rate_limited", 429, "rate_limited"],
    ["unavailable", 503, "unavailable"],
    ["refused", 422, "refused"],
    ["auth", 503, "not_configured"],
    ["bad_request", 502, "internal"],
  ] as const)("maps provider error %s to %i %s", async (kind, status, code) => {
    const handle = createAssistantHandler({
      createProvider: () => failingProvider(new ProviderError(kind, "test")),
      logError: () => {},
    });
    const response = await handle(chatRequest(QUESTION), ENV);
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ status: "error", error: code });
  });

  it("logs operator problems without the visitor's message", async () => {
    const logError = vi.fn();
    const handle = createAssistantHandler({
      createProvider: () => failingProvider(new ProviderError("auth", "bad key")),
      logError,
    });
    await handle(chatRequest(QUESTION), ENV);

    expect(logError).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(logError.mock.calls)).not.toContain("What does she do?");
  });

  it("returns the email draft when the provider prepares one", async () => {
    const response = await createAssistantHandler()(
      chatRequest({
        language: "en",
        messages: [{ role: "user", content: "I want to contact her" }],
      }),
      ENV,
    );
    const body = await response.json();
    expect(body.emailDraft.subject).toBeTruthy();
    expect(body.emailDraft.body).toContain("I want to contact her");
  });
});

describe("assistant handler with Workers AI", () => {
  it("answers through the Worker's AI binding, with no key configured", async () => {
    const run = vi.fn(async () => ({
      choices: [
        { message: { role: "assistant", content: "She is a developer." }, finish_reason: "stop" },
      ],
    }));
    const handle = createAssistantHandler();

    const response = await handle(
      chatRequest(QUESTION),
      { ALLOWED_ORIGINS: SITE },
      { workersAi: { run } },
    );

    expect(await response.json()).toEqual({ status: "ok", reply: "She is a developer." });
    expect(run).toHaveBeenCalledWith("@cf/zai-org/glm-4.7-flash", expect.any(Object));
  });

  it("reports 'not configured' without a binding or REST credentials", async () => {
    const response = await createAssistantHandler()(chatRequest(QUESTION), {
      ALLOWED_ORIGINS: SITE,
    });
    expect(await response.json()).toEqual({ status: "error", error: "not_configured" });
  });
});

describe("assistant handler output", () => {
  it("removes Markdown from replies and email drafts before they reach visitors", async () => {
    const handle = createAssistantHandler({
      createProvider: () => ({
        name: "markdown",
        reply: async () => ({
          text: "#### Skills\n- **React**",
          emailDraft: { subject: "**Interview**", body: "Hi Fatima,\n\n**Welcome**" },
          truncated: false,
        }),
      }),
    });

    const body = await (await handle(chatRequest(QUESTION), ENV)).json();

    expect(body.reply).toBe("Skills\n- React");
    expect(body.emailDraft).toEqual({ subject: "Interview", body: "Hi Fatima,\n\nWelcome" });
  });

  it("gives the provider the facts in the visitor's language", async () => {
    const reply = vi.fn(createMockProvider().reply);
    const handle = createAssistantHandler({ createProvider: () => ({ name: "spy", reply }) });

    await handle(chatRequest({ ...QUESTION, language: "sv" }), ENV);

    expect(reply.mock.calls[0]?.[0].system).toContain("PORTFOLIO FACTS (in Swedish)");
  });
});
