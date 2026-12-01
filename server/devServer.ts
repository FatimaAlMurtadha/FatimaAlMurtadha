/**
 * Runs the assistant endpoint inside `yarn dev` (loaded by the Vite plugin in
 * vite.config.ts). Converts Node's request/response to the Fetch API so the
 * exact same handler as in production is exercised locally.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import type { AssistantEnv } from "./assistant/config";
import { createAssistantHandler } from "./assistant/handler";

const handleAssistantRequest = createAssistantHandler();

export async function handleDevRequest(
  req: IncomingMessage,
  res: ServerResponse,
  env: AssistantEnv,
): Promise<void> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? new TextEncoder().encode(chunk) : chunk);
  }

  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(name, value);
    else if (Array.isArray(value)) headers.set(name, value.join(", "));
  }
  headers.set("x-real-ip", req.socket.remoteAddress ?? "local");

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const request = new Request(`http://localhost${req.url ?? "/"}`, {
    method: req.method ?? "GET",
    headers,
    ...(hasBody && { body: Buffer.concat(chunks) }),
  });

  // The local dev site and API share an origin; allow it regardless of ALLOWED_ORIGINS.
  const response = await handleAssistantRequest(request, { ...env, ALLOWED_ORIGINS: "*" });
  res.statusCode = response.status;
  response.headers.forEach((value, name) => {
    res.setHeader(name, value);
  });
  res.end(Buffer.from(await response.arrayBuffer()));
}
