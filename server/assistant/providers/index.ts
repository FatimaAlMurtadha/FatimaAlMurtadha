import type { AssistantConfig } from "../config";
import { createAnthropicProvider } from "./anthropic";
import { createMockProvider } from "./mock";
import type { AssistantProvider } from "./types";
import {
  createWorkersAiProvider,
  createWorkersAiRestRunner,
  type WorkersAiRunner,
} from "./workersAi";

/** Platform bindings that are objects rather than text settings. */
export interface AssistantServices {
  /** Cloudflare's `AI` binding (`env.AI`), present inside the deployed Worker. */
  workersAi?: WorkersAiRunner;
}

/** Returns the configured provider, or null when it cannot run (e.g. no key or binding). */
export function createProvider(
  config: AssistantConfig,
  services: AssistantServices = {},
): AssistantProvider | null {
  switch (config.provider) {
    case "mock":
      return createMockProvider();
    case "workers-ai": {
      const runner =
        services.workersAi ??
        (config.cloudflareRest ? createWorkersAiRestRunner(config.cloudflareRest) : undefined);
      if (runner === undefined) return null;
      return createWorkersAiProvider({ runner, model: config.model, maxTokens: config.maxTokens });
    }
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
