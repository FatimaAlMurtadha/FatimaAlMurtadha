/**
 * Backend configuration, read from environment variables / Worker bindings.
 * Secrets (ANTHROPIC_API_KEY) only ever live here, on the server.
 *
 *   AI_PROVIDER            "anthropic" (default) | "mock"
 *   ANTHROPIC_API_KEY      secret; without it the assistant answers "not configured"
 *   AI_MODEL               default "claude-opus-5-5"
 *   AI_EFFORT              "low" (default) | "medium" | "high"
 *   AI_MAX_TOKENS          output cap per reply, default 4096
 *   ALLOWED_ORIGINS        comma-separated site origins allowed to call the API
 *   RATE_LIMIT_REQUESTS    requests per visitor per window, default 20
 *   RATE_LIMIT_WINDOW_MINUTES  default 10
 */
export type AssistantEnv = Readonly<Record<string, string | undefined>>;

export interface AssistantConfig {
  provider: "anthropic" | "mock";
  anthropicApiKey: string | undefined;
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
  const apiKey = env.ANTHROPIC_API_KEY?.trim();

  return {
    provider: readEnum(env, "AI_PROVIDER", ["anthropic", "mock"], "anthropic"),
    anthropicApiKey: apiKey === "" ? undefined : apiKey,
    model: env.AI_MODEL?.trim() || "claude-opus-5-5",
    effort: readEnum(env, "AI_EFFORT", ["low", "medium", "high"], "low"),
    maxTokens: readPositiveInteger(env, "AI_MAX_TOKENS", 4096),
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
