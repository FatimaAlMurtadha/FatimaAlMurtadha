/**
 * Cloudflare Worker entry point (deploy: see docs/ASSISTANT.md).
 * Serves POST /api/assistant; everything else is 404.
 * Settings arrive as `env` vars (wrangler.toml), secrets via `wrangler secret`,
 * and Workers AI as the keyless `AI` binding.
 */
import type { AssistantEnv } from "./assistant/config";
import { createAssistantHandler } from "./assistant/handler";
import { isWorkersAiRunner } from "./assistant/providers/workersAi";

// Not exported: Workers treat every named export of this module as an entry point.
const ASSISTANT_PATH = "/api/assistant";

const handleAssistantRequest = createAssistantHandler();

/** Text settings only; bindings such as `AI` are passed separately. */
function textSettings(env: Readonly<Record<string, unknown>>): AssistantEnv {
  return Object.fromEntries(
    Object.entries(env).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

export default {
  async fetch(request: Request, env: Readonly<Record<string, unknown>>): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname !== ASSISTANT_PATH) {
      return new Response("Not found", { status: 404 });
    }
    return handleAssistantRequest(request, textSettings(env), {
      ...(isWorkersAiRunner(env.AI) && { workersAi: env.AI }),
    });
  },
};
