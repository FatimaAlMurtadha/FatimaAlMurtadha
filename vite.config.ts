/// <reference types="vitest/config" />
import type { IncomingMessage, ServerResponse } from "node:http";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

/**
 * URL path the site is served from. Deployment-specific, so it is supplied by
 * the deployment (see .github/workflows/deploy.yml, which sets it to
 * "/<repository-name>/" for GitHub Pages) instead of being hard-coded here.
 * Defaults to "/" (root of a domain: local dev, custom domain, other hosts).
 * The app reads it at runtime via `import.meta.env.BASE_URL`.
 */
function resolveBasePath(): string {
  const basePath = process.env.BASE_PATH ?? "/";
  if (!basePath.startsWith("/") || !basePath.endsWith("/")) {
    throw new Error(`BASE_PATH must start and end with "/", got "${basePath}".`);
  }
  return basePath;
}

type DevHandler = (
  req: IncomingMessage,
  res: ServerResponse,
  env: Record<string, string>,
) => Promise<void>;

function isDevHandler(value: unknown): value is DevHandler {
  return typeof value === "function";
}

/**
 * `yarn dev` only: serves the AI assistant API at /api/assistant using the
 * same handler as production (server/). Reads every variable from .env files,
 * including secrets like ANTHROPIC_API_KEY — these stay in this Node process;
 * only VITE_* variables are ever exposed to the browser.
 */
function assistantDevApi(): Plugin {
  return {
    name: "assistant-dev-api",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), "");
      server.middlewares.use("/api/assistant", (req, res, next) => {
        server
          .ssrLoadModule("/server/devServer.ts")
          .then((module) => {
            const handler: unknown = module.handleDevRequest;
            if (!isDevHandler(handler))
              throw new Error("server/devServer.ts has no handleDevRequest.");
            return handler(req, res, env);
          })
          .catch(next);
      });
    },
  };
}

export default defineConfig({
  base: resolveBasePath(),
  plugins: [react(), assistantDevApi()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
  },
});
