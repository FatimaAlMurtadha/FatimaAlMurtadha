import type { AssistantConfig } from "../config";
import { createAnthropicProvider } from "./anthropic";
import { createMockProvider } from "./mock";
import type { AssistantProvider } from "./types";

/** Returns the configured provider, or null when it cannot run (e.g. no API key). */
export function createProvider(config: AssistantConfig): AssistantProvider | null {
  switch (config.provider) {
    case "mock":
      return createMockProvider();
    case "anthropic":
      if (config.anthropicApiKey === undefined) return null;
      return createAnthropicProvider({
        apiKey: config.anthropicApiKey,
        model: config.model,
        effort: config.effort,
        maxTokens: config.maxTokens,
      });
  }
}
