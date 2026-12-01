// @vitest-environment node
import { describe, expect, it } from "vitest";
import { ConfigError, readAssistantConfig } from "./config";

const ACCOUNT_ID = "0123456789abcdef0123456789abcdef";

describe("assistant config", () => {
  it("defaults to free, keyless Workers AI with GLM-4.7-flash", () => {
    const config = readAssistantConfig({});
    expect(config.provider).toBe("workers-ai");
    expect(config.model).toBe("@cf/zai-org/glm-4.7-flash");
    expect(config.maxTokens).toBe(1024);
    expect(config.cloudflareRest).toBeUndefined();
  });

  it("uses each provider's own default model unless AI_MODEL is set", () => {
    expect(readAssistantConfig({ AI_PROVIDER: "anthropic" }).model).toBe("claude-opus-5-5");
    expect(
      readAssistantConfig({ AI_PROVIDER: "workers-ai", AI_MODEL: "@cf/other/model" }).model,
    ).toBe("@cf/other/model");
  });

  it("enables REST access only when both account id and token are set", () => {
    expect(
      readAssistantConfig({ CLOUDFLARE_ACCOUNT_ID: ACCOUNT_ID }).cloudflareRest,
    ).toBeUndefined();
    expect(
      readAssistantConfig({ CLOUDFLARE_ACCOUNT_ID: ACCOUNT_ID, CLOUDFLARE_API_TOKEN: "t" })
        .cloudflareRest,
    ).toEqual({ accountId: ACCOUNT_ID, apiToken: "t" });
  });

  it("explains a wrong account id, such as the login email", () => {
    expect(() => readAssistantConfig({ CLOUDFLARE_ACCOUNT_ID: "someone@example.com" })).toThrow(
      /32-character Account ID/,
    );
  });

  it("rejects an unknown provider", () => {
    expect(() => readAssistantConfig({ AI_PROVIDER: "openai" })).toThrow(ConfigError);
  });
});
