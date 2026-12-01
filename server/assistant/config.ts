/**
 * Backend configuration, read from environment variables / Worker vars.
 * Secrets only ever live here, on the server.
 *
 *   AI_PROVIDER            "workers-ai" (default) | "anthropic" | "mock"
 *   AI_MODEL               default per provider (see DEFAULT_MODELS)
 *   AI_MAX_TOKENS          output cap per reply, default per provider
 *   AI_EFFORT              Claude only: "low" (default) | "medium" | "high"
 *   ANTHROPIC_API_KEY      secret, AI_PROVIDER=anthropic only
 *   (Deliberately not CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN: Wrangler
 *   reads those from .env files for its own login, so a Workers-AI-only token
 *   under those names would block `wrangler deploy`.)
 *   WORKERS_AI_ACCOUNT_ID  local dev with Workers AI only (the deployed Worker
 *   WORKERS_AI_API_TOKEN   uses the keyless `AI` binding instead)
 *   ALLOWED_ORIGINS        comma-separated site origins allowed to call the API
 *   RATE_LIMIT_REQUESTS    requests per visitor per window, default 20
 *   RATE_LIMIT_WINDOW_MINUTES  default 10
 */
export type AssistantEnv = Readonly<Record<string, string | undefined>>;

export const PROVIDERS = ["workers-ai", "anthropic", "mock"] as const;

export type ProviderName = (typeof PROVIDERS)[number];

const DEFAULT_MODELS: Record<ProviderName, string> = {
  "workers-ai": "@cf/zai-org/glm-4.7-flash",
  anthropic: "claude-opus-5-5",
  mock: "mock",
};

/** Workers AI: keep replies short so the free daily allowance lasts. */
const DEFAULT_MAX_TOKENS: Record<ProviderName, number> = {
  "workers-ai": 1024,
  anthropic: 4096,
  mock: 1024,
};

export interface AssistantConfig {
  provider: ProviderName;
  anthropicApiKey: string | undefined;
  /** REST access for local development; unused when the `AI` binding exists. */
  cloudflareRest: { accountId: string; apiToken: string } | undefined;
  model: string;
  effort: "low" | "medium" | "high";
  maxTokens: number;
  /** "any" is only used by the local dev server. */
  allowedOrigins: readonly string[] | "any";
  rateLimit: { maxRequests: number; windowMs: number };
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

function readEnum<T extends string>(
  env: AssistantEnv,
  name: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const raw = env[name]?.trim();
  if (raw === undefined || raw === "") return fallback;
  const match = allowed.find((value) => value === raw);
  if (match === undefined) {
    throw new ConfigError(`${name} must be one of ${allowed.join(", ")}; got "${raw}".`);
  }
  return match;
}

function readPositiveInteger(env: AssistantEnv, name: string, fallback: number): number {
  const raw = env[name]?.trim();
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new ConfigError(`${name} must be a positive integer; got "${raw}".`);
  }
  return value;
}

export function readAssistantConfig(env: AssistantEnv): AssistantConfig {
  const origins = env.ALLOWED_ORIGINS?.trim() ?? "";
  const provider = readEnum(env, "AI_PROVIDER", PROVIDERS, "workers-ai");
  const apiKey = env.ANTHROPIC_API_KEY?.trim();
  const accountId = env.WORKERS_AI_ACCOUNT_ID?.trim();
  // A common mix-up is pasting the login email; the API then answers 404.
  if (accountId && !/^[0-9a-f]{32}$/i.test(accountId)) {
    throw new ConfigError(
      "WORKERS_AI_ACCOUNT_ID must be the 32-character Account ID from the Cloudflare dashboard (not an email address or account name).",
    );
  }
  const apiToken = env.WORKERS_AI_API_TOKEN?.trim();

  return {
    provider,
    anthropicApiKey: apiKey === "" ? undefined : apiKey,
    cloudflareRest: accountId && apiToken ? { accountId, apiToken } : undefined,
    model: env.AI_MODEL?.trim() || DEFAULT_MODELS[provider],
    effort: readEnum(env, "AI_EFFORT", ["low", "medium", "high"], "low"),
    maxTokens: readPositiveInteger(env, "AI_MAX_TOKENS", DEFAULT_MAX_TOKENS[provider]),
    allowedOrigins:
      origins === "*"
        ? "any"
        : origins
            .split(",")
            .map((origin) => origin.trim().replace(/\/$/, ""))
            .filter((origin) => origin !== ""),
    rateLimit: {
      maxRequests: readPositiveInteger(env, "RATE_LIMIT_REQUESTS", 20),
      windowMs: readPositiveInteger(env, "RATE_LIMIT_WINDOW_MINUTES", 10) * 60_000,
    },
  };
}
