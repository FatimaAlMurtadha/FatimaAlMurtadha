/**
 * Cloudflare Worker entry point (deploy: see docs/ASSISTANT.md).
 * Serves POST /api/assistant; everything else is 404.
 * Secrets and settings arrive as `env` bindings (wrangler.toml + `wrangler secret`).
 */
import type { AssistantEnv } from "./assistant/config";
import { createAssistantHandler } from "./assistant/handler";

// Not exported: Workers treat every named export of this module as an entry point.
const ASSISTANT_PATH = "/api/assistant";

const handleAssistantRequest = createAssistantHandler();

export default {
  async fetch(request: Request, env: AssistantEnv): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname !== ASSISTANT_PATH) {
      return new Response("Not found", { status: 404 });
    }
    return handleAssistantRequest(request, env);
  },
};
