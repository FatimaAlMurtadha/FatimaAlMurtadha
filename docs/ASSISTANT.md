# AI Assistant — Setup and Operations

The portfolio has a floating AI assistant (bottom corner). Visitors can ask about Fatima's
background, skills and projects in English, Swedish or Arabic, get project recommendations, and
have an email to Fatima drafted for them, which they review and send from their own email app.

```text
Browser (GitHub Pages)                     Backend (Cloudflare Worker)            AI provider
src/features/assistant/   ── POST JSON ──▶  server/worker.ts                  ──▶  Claude (Anthropic API)
  chat UI, no secrets                        validation, CORS, rate limit,
                                             knowledge prompt, API key
```

GitHub Pages can only serve static files, so the part that holds the API key runs separately as a
small Cloudflare Worker (free tier is enough for a portfolio). The handler uses only the standard
Fetch API, so it can also move to another serverless host later.

The assistant **only appears on the site when a backend URL is configured**. Until then visitors
don't see it.

## 1. Try it locally

```bash
cp .env.example .env.local      # git-ignored
# put your key in .env.local:  ANTHROPIC_API_KEY=sk-ant-...
yarn dev                        # http://localhost:5173 → chat button bottom right
```

- No key yet? `yarn assistant:mock` runs the same UI with canned offline answers (free).
- Without a key and without mock mode, the chat says "The assistant isn't available yet".
- The key stays in the local Node process. Only `VITE_*` variables ever reach the browser —
  **never** name a key `VITE_…`.

## 2. Deploy the backend (one time)

Needs a free Cloudflare account. Commands use a pinned Wrangler version via `npx`.

```bash
npx --yes wrangler@4.160.1 login                      # opens the browser
npx --yes wrangler@4.160.1 secret put ANTHROPIC_API_KEY   # paste the key when asked
yarn worker:deploy
```

The deploy prints the Worker URL, e.g. `https://portfolio-assistant.<your-subdomain>.workers.dev`.
The API lives at that URL + `/api/assistant`.

Settings are in `wrangler.toml` (`[vars]`); change them there and redeploy. The API key is only
ever stored as a Wrangler **secret**, never in the file.

## 3. Show the assistant on the website

1. GitHub → repository **Settings → Secrets and variables → Actions → Variables** → New variable:
   `ASSISTANT_API_URL` = `https://portfolio-assistant.<your-subdomain>.workers.dev/api/assistant`
   (a _variable_, not a secret: the URL is public anyway).
2. Push to `main` (or re-run the workflow). The build bakes the URL in and the chat button appears.

If the site moves to another domain, add it to `ALLOWED_ORIGINS` in `wrangler.toml`
(comma-separated) and redeploy, otherwise browsers get `forbidden_origin`.

## Settings

| Variable                                            | Default             | Meaning                                                                                                      |
| --------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------ |
| `ANTHROPIC_API_KEY`                                 | —                   | **Secret.** Without it the chat answers "not available yet".                                                 |
| `AI_PROVIDER`                                       | `anthropic`         | `mock` = offline canned answers.                                                                             |
| `AI_MODEL`                                          | `claude-opus-5-5`   | Any Claude model id. A cheaper model (e.g. `claude-haiku-5-5`) lowers cost per answer; quality is your call. |
| `AI_EFFORT`                                         | `low`               | Reasoning effort: `low` / `medium` / `high`. Chat answers rarely need more than `low`.                       |
| `AI_MAX_TOKENS`                                     | `4096`              | Hard cap on each answer's length (and cost).                                                                 |
| `ALLOWED_ORIGINS`                                   | GitHub Pages origin | Sites allowed to call the API.                                                                               |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_MINUTES` | `20` / `10`         | Per-visitor limit.                                                                                           |

## Cost and abuse protection

The endpoint is public, so anyone can send it questions. Built in:

- Message validation (max 20 messages × 1,500 characters per request), body size limit.
- CORS: only the configured site origins are accepted from browsers.
- Per-visitor rate limit (best effort: each Worker instance counts separately).
- Output capped by `AI_MAX_TOKENS`; the knowledge prompt is cached by the API, so repeated
  questions mostly pay for the short conversation, not the whole portfolio text.

Strongly recommended in addition:

- **Set a monthly spend limit** for the API key's workspace in the Anthropic Console. This is the
  only hard guarantee on cost.
- For stricter limits, add a Cloudflare **Rate limiting rule** for the Worker route.

## Privacy

- Visitor messages are sent to the AI provider to generate answers; they are not stored by this
  backend and are never written to its logs (only operator errors such as an invalid key are).
- The chat lives in the visitor's browser memory and is gone after a reload.
- Consider mentioning the assistant in a privacy note on the site.

## How it works (for developers)

| Piece                                                      | File                                                                                                            |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| HTTP contract (shared types + request validation)          | `src/features/assistant/contract.ts`                                                                            |
| Chat UI (launcher, panel, messages, composer, email draft) | `src/features/assistant/*.tsx`                                                                                  |
| Conversation state                                         | `src/features/assistant/useAssistantChat.ts`                                                                    |
| HTTP handler (CORS, validation, rate limit, error mapping) | `server/assistant/handler.ts`                                                                                   |
| What the assistant knows + its instructions                | `server/assistant/knowledge.ts` — built from `src/content/` and the English locale, so it updates with the site |
| Provider interface                                         | `server/assistant/providers/types.ts`                                                                           |
| Claude provider                                            | `server/assistant/providers/anthropic.ts`                                                                       |
| Cloudflare entry / local dev adapter                       | `server/worker.ts` / `server/devServer.ts` (+ plugin in `vite.config.ts`)                                       |

**Email drafts:** the model can call a `prepare_email_draft` tool. The draft is shown in the chat
with an "Open in my email app" button that builds a `mailto:` link (`src/lib/mailto.ts`). Nothing is
ever sent by the site.

**Switching AI provider:** implement `AssistantProvider` in `server/assistant/providers/<name>.ts`,
add it to `createProvider()` in `providers/index.ts` and to `AI_PROVIDER` in `config.ts`. The chat UI
and the HTTP contract don't change.

**Moving off Cloudflare:** `createAssistantHandler()` takes a standard `Request` and returns a
`Response`. Any platform with Fetch-style functions (Netlify/Vercel edge functions, Deno, Bun) can
call it with its environment variables in a few lines, like `server/worker.ts` does.

## Troubleshooting

| Visitor sees                      | Likely cause                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------------------------------- |
| No chat button                    | `ASSISTANT_API_URL` repository variable not set, or the site wasn't rebuilt.                        |
| "isn't available yet"             | Missing/invalid `ANTHROPIC_API_KEY` secret, or invalid settings. Check `npx wrangler@4.160.1 tail`. |
| "isn't available on this website" | The site's origin is missing from `ALLOWED_ORIGINS`.                                                |
| "Couldn't reach the assistant"    | Wrong URL in `ASSISTANT_API_URL`, or the Worker isn't deployed.                                     |
| "Lots of questions right now"     | Rate limit reached (ours or the provider's).                                                        |
