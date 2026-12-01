# AI Assistant — Setup and Operations

The portfolio has a floating AI assistant (bottom corner). Visitors can ask about Fatima's
background, skills and projects in English, Swedish or Arabic, get project recommendations, and
have an email to Fatima drafted for them, which they review and send from their own email app.

```text
Browser (GitHub Pages)                     Backend (Cloudflare Worker)              AI model
src/features/assistant/   ── POST JSON ──▶  server/worker.ts                    ──▶  Workers AI: GLM-4.7-flash
  chat UI, no secrets                        validation, CORS, rate limit,          (via the keyless AI binding)
                                             knowledge prompt                       or Claude (Anthropic API key)
```

GitHub Pages can only serve static files, so the assistant's backend runs separately as a small
Cloudflare Worker. The handler uses only the standard Fetch API, so it can move to another
serverless host later.

The assistant **only appears on the site when a backend URL is configured**. Until then visitors
don't see it.

## Default provider: Cloudflare Workers AI (free, no API key)

The default model is [GLM-4.7-flash](https://developers.cloudflare.com/workers-ai/models/glm-4.7-flash/)
(`@cf/zai-org/glm-4.7-flash`) on Cloudflare Workers AI:

- **No API key exists.** The deployed Worker reaches the model through the `AI` binding declared in
  `wrangler.toml`; Cloudflare authorises it internally. There is nothing to leak, rotate or store.
- **Free:** 10,000 neurons per day at no charge (resets 00:00 UTC). With the current portfolio text
  (≈3,000-token prompt) and 1,024-token answer cap, a question uses roughly 25 neurons — an
  estimate of a few hundred questions a day; long conversations cost more per question.
- **Hard cost cap on the Workers Free plan:** when the daily allowance is used up, requests fail and
  visitors see "temporarily unavailable" until the next day. You are never billed. (On the Workers
  _Paid_ plan, usage above the allowance is billed per neuron instead.)
- **Privacy:** Cloudflare lists zero data retention for this model.
- Reasoning ("thinking") is turned off for this model: portfolio questions don't need it and it
  would use the free allowance faster.

Quality note: GLM-4.7-flash is a fast, small model. Cloudflare describes it as multilingual
(100+ languages) but does not list Swedish or Arabic specifically — try questions in all three
languages before relying on it. Claude remains available (see "Use Claude instead").

## 1. Try it locally

On your computer there is no Cloudflare binding, so local development calls the same model through
Cloudflare's REST API with a token that stays in `.env.local` (git-ignored, never sent to the browser).

1. Cloudflare dashboard → copy your **Account ID**.
2. Cloudflare dashboard → **My Profile → API Tokens → Create Token** → give it **Workers AI**
   permission only (nothing else) → copy the token.
3. Then:

```bash
cp .env.example .env.local      # git-ignored
# in .env.local:
#   AI_PROVIDER=workers-ai
#   WORKERS_AI_ACCOUNT_ID=<your account id>
#   WORKERS_AI_API_TOKEN=<the token>
yarn dev                        # http://localhost:5173 → chat button bottom right
```

- Nothing to set up yet? `yarn assistant:mock` runs the same UI with canned offline answers.
- Server-side settings must **never** be named `VITE_…` — only `VITE_*` variables reach the browser.
- The deployed Worker does not need the token; you can delete it when you're done testing.

## 2. Deploy the backend (one time)

Needs a free Cloudflare account (Workers Free plan is enough). Commands use a pinned Wrangler version.

```bash
npx --yes wrangler@4.160.1 login     # opens the browser
yarn worker:deploy
```

No secret is needed for Workers AI. The deploy prints the Worker URL, e.g.
`https://portfolio-assistant.<your-subdomain>.workers.dev`; the API is that URL + `/api/assistant`.

Settings live in `wrangler.toml` (`[vars]`); change them there and redeploy.

## 3. Show the assistant on the website

1. GitHub → repository **Settings → Secrets and variables → Actions → Variables** → New variable:
   `ASSISTANT_API_URL` = `https://portfolio-assistant.<your-subdomain>.workers.dev/api/assistant`
   (a _variable_, not a secret: the URL is public anyway).
2. Push to `main` (or re-run the workflow). The build bakes the URL in and the chat button appears.

If the site moves to another domain, add it to `ALLOWED_ORIGINS` in `wrangler.toml`
(comma-separated) and redeploy, otherwise browsers get `forbidden_origin`.

## Use Claude instead (optional)

In `wrangler.toml` set `AI_PROVIDER = "anthropic"`, `AI_MODEL = "claude-opus-5-5"`,
`AI_EFFORT = "low"`, `AI_MAX_TOKENS = "4096"`, store the key as a secret and redeploy:

```bash
npx --yes wrangler@4.160.1 secret put ANTHROPIC_API_KEY
yarn worker:deploy
```

Claude is paid per use: set a monthly spend limit in the Anthropic Console. Locally, put
`AI_PROVIDER=anthropic` and `ANTHROPIC_API_KEY=…` in `.env.local`.

## Settings

| Variable                                            | Default                                                              | Meaning                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| `AI_PROVIDER`                                       | `workers-ai`                                                         | `workers-ai`, `anthropic`, or `mock` (offline canned answers). |
| `AI_MODEL`                                          | `@cf/zai-org/glm-4.7-flash` (Workers AI), `claude-opus-5-5` (Claude) | Model id for the chosen provider.                              |
| `AI_MAX_TOKENS`                                     | `1024` (Workers AI), `4096` (Claude)                                 | Hard cap on each answer's length (and usage).                  |
| `AI_EFFORT`                                         | `low`                                                                | Claude only: reasoning effort `low` / `medium` / `high`.       |
| `WORKERS_AI_ACCOUNT_ID` / `WORKERS_AI_API_TOKEN`    | —                                                                    | Local development with Workers AI only (`.env.local`).         |
| `ANTHROPIC_API_KEY`                                 | —                                                                    | **Secret**, Claude only.                                       |
| `ALLOWED_ORIGINS`                                   | GitHub Pages origin                                                  | Sites allowed to call the API.                                 |
| `RATE_LIMIT_REQUESTS` / `RATE_LIMIT_WINDOW_MINUTES` | `20` / `10`                                                          | Per-visitor limit.                                             |

## Security and abuse protection

The endpoint is public, so anyone can send it questions. Built in:

- No AI credentials in the deployed system at all when using Workers AI (binding, not key).
- Message validation (max 20 messages × 1,500 characters per request), body size limit.
- CORS: only the configured site origins are accepted from browsers.
- Per-visitor rate limit (best effort: each Worker instance counts separately). Workers AI also
  limits text models to 300 requests per minute per account.
- Output capped by `AI_MAX_TOKENS`.
- On the Workers Free plan the daily allowance is a hard spending cap of zero.

Optional: add a Cloudflare **Rate limiting rule** on the Worker route for stricter per-IP limits.

## Privacy

- Visitor messages are sent to the AI provider to generate answers; they are not stored by this
  backend and are never written to its logs (only operator errors are).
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
| Provider interface + registry                              | `server/assistant/providers/types.ts`, `providers/index.ts`                                                     |
| Workers AI provider (binding + local REST)                 | `server/assistant/providers/workersAi.ts`                                                                       |
| Claude provider                                            | `server/assistant/providers/anthropic.ts`                                                                       |
| Cloudflare entry / local dev adapter                       | `server/worker.ts` / `server/devServer.ts` (+ plugin in `vite.config.ts`)                                       |

**Email drafts:** the model can call a `prepare_email_draft` tool. The draft is shown in the chat
with an "Open in my email app" button that builds a `mailto:` link (`src/lib/mailto.ts`). Nothing is
ever sent by the site.

**Adding another provider:** implement `AssistantProvider` in `server/assistant/providers/<name>.ts`,
add it to `createProvider()` in `providers/index.ts` and to `PROVIDERS` in `config.ts`. The chat UI
and the HTTP contract don't change.

**Moving off Cloudflare:** `createAssistantHandler()` takes a standard `Request` and returns a
`Response`. Any platform with Fetch-style functions can call it, like `server/worker.ts` does.
Workers AI then works through the REST API (account ID + token as server secrets).

## Troubleshooting

| Visitor sees                      | Likely cause                                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| No chat button                    | `ASSISTANT_API_URL` repository variable not set, or the site wasn't rebuilt.                                             |
| "isn't available yet"             | No `[ai]` binding (deployed) / no `CLOUDFLARE_*` values (local), or invalid settings. Check `npx wrangler@4.160.1 tail`. |
| "temporarily unavailable"         | Daily free Workers AI allowance used up (resets 00:00 UTC), or the model is down.                                        |
| "isn't available on this website" | The site's origin is missing from `ALLOWED_ORIGINS`.                                                                     |
| "Couldn't reach the assistant"    | Wrong URL in `ASSISTANT_API_URL`, or the Worker isn't deployed.                                                          |
| "Lots of questions right now"     | Rate limit reached (ours or the provider's).                                                                             |
