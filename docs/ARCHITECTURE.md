# Portfolio — Architecture & Developer Guide

Client-side React + TypeScript single-page portfolio, deployed to GitHub Pages at
<https://fatimaalmurtadha.github.io/FatimaAlMurtadha/>.

> `README.md` is the GitHub **profile** README (it is shown on the GitHub profile page),
> so developer documentation lives here instead.

## Quick start

Requires Node 22.18+ (see `.nvmrc`; tooling scripts run TypeScript directly) and Yarn 1. With nvm: `nvm use`.

```bash
yarn install
yarn dev               # http://localhost:5173/
yarn verify            # lint + typecheck + tests + contrast check + production build
yarn preview           # serve the production build locally

# Reproduce the GitHub Pages build exactly (served under /FatimaAlMurtadha/):
BASE_PATH=/FatimaAlMurtadha/ yarn build && BASE_PATH=/FatimaAlMurtadha/ yarn preview
```

| Script                          | Purpose                                                                                      |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| `yarn lint` / `yarn lint:fix`   | Biome formatting, linting and import order                                                   |
| `yarn typecheck`                | Strict TypeScript (app, tests and tooling projects)                                          |
| `yarn test` / `yarn test:watch` | Vitest + Testing Library (jsdom)                                                             |
| `yarn check:contrast`           | WCAG contrast check of every semantic colour pairing; fails on regressions or a stale report |
| `yarn report:contrast`          | Regenerates `docs/contrast-report.md`                                                        |
| `yarn build`                    | Type-check, then Vite production build into `dist/`                                          |

## Stack and why

| Area          | Choice                                                                          | Notes                                                                                                              |
| ------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| UI            | React 19, function components + hooks                                           |                                                                                                                    |
| Language      | TypeScript, strict (+ `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) |                                                                                                                    |
| Build         | Vite                                                                            | Base path comes from `BASE_PATH` (set by the deploy workflow)                                                      |
| UI primitives | Base UI (`@base-ui/react`)                                                      | Dialog (mobile menu), Toggle, ToggleGroup, DirectionProvider                                                       |
| State         | React context + hooks                                                           | Three pieces of global state: language, theme (light/dark) and design                                              |
| Styling       | Plain CSS + custom properties                                                   | Tokens in `src/styles/tokens.css`; component CSS next to components                                                |
| Lint/format   | Biome                                                                           | `biome.json`                                                                                                       |
| Tests         | Vitest, Testing Library, jsdom                                                  |                                                                                                                    |
| Routing       | None                                                                            | Single page with in-page anchors. Add TanStack Router when a real second route (e.g. project detail pages) exists. |

## Directory structure

```text
index.html                  Vite entry; inline script applies theme + design before first paint
public/files/               Downloadable PDFs/JPGs (stable URLs, served as-is)
src/
├── main.tsx                Entry: global CSS, sets <html lang dir>, mounts <App>
├── app/
│   ├── App.tsx             Page composition (header, sections in order, footer)
│   ├── AppProviders.tsx    Theme → Design → Language → Base UI direction providers
│   └── sections.ts         Ordered section ids; drives navigation
├── components/
│   ├── layout/             Site chrome: header, nav list, mobile menu, switchers, footer, <Section>
│   └── ui/                 Small reusable pieces: Card, ExternalLink, SocialLinks, shared button CSS
├── features/<section>/     One folder per page section (component + its CSS)
├── content/                Language-neutral typed data: projects, career, skills, documents, profile
├── i18n/
│   ├── languages.ts        Supported languages, direction, default, storage, <html> sync
│   ├── types.ts            `Messages` — the contract every locale must satisfy
│   ├── locales/            en.ts (source of truth), sv.ts, ar.ts, index.ts (registry)
│   ├── LanguageProvider.tsx, LanguageContext.ts, useLanguage.ts
├── theme/                  Theme (light/dark) and design: names, storage, providers, hooks
├── hooks/useActiveSection.ts   IntersectionObserver-based nav highlight
├── lib/                    preferenceStorage (safe localStorage), publicAssetUrl (base-path URLs)
├── styles/                 tokens.css (design tokens), base.css (reset, typography, focus), global.css
└── test/                   Test setup, matchMedia stand-in, renderApp helper
server/                     AI assistant backend (Cloudflare Worker + local dev adapter) — see docs/ASSISTANT.md
tools/contrast-check.ts     Reads tokens.css and verifies WCAG ratios
```

### Separation of responsibilities

- **Content vs. text vs. UI.** `src/content/` holds ids, URLs, file paths and technology names.
  `src/i18n/locales/` holds every human-readable string, keyed by those ids.
  Feature components only combine the two; they contain no copy.
- **Language, theme and design are independent.** Each has its own provider, storage key and
  `<html>` attribute (`lang`/`dir`, `data-theme`, `data-design`); none imports another.
- **Colours only in tokens.** Components use semantic tokens (`--color-link`,
  `--color-card-bg`, …), never HEX values or raw brand tokens.

## Key mechanisms

### Language (`src/i18n/`)

- `useLanguage()` → `{ language, direction, messages, setLanguage }`; `useMessages()` for text only.
- First visit is always English (browser language is deliberately ignored). An explicit choice is
  saved under `localStorage["language"]`.
- `main.tsx` applies `lang`/`dir` before the first render; the provider keeps them and the tab
  title in sync afterwards. CSS uses logical properties, so the layout mirrors automatically.
- Base UI receives the direction through `DirectionProvider` (arrow-key behaviour in RTL).
- Type safety: each locale is typed as `Messages`. `Record<ProjectId, …>` etc. tie translations to
  content ids, so a new project/section/skill group fails the type check until every locale has text.
  `locales.test.ts` additionally catches empty strings and lists whose length differs from English.

### Theme (`src/theme/`, `src/styles/tokens.css`)

- `useTheme()` → `{ theme, setTheme }`. Explicit choice (`localStorage["theme"]`) wins; otherwise
  the OS preference, followed live via `useSyncExternalStore`.
- The inline script in `index.html` applies `data-theme` before CSS paints (no flash). It must use
  the same storage key as `THEME_STORAGE_KEY`; `themeBootstrap.test.ts` enforces that.
- **Designs.** Two designs, each with light and dark: Old Sana'a (`sanaa`, the default) and
  Qamariya (`qamariya`). `useDesign()` → `{ design, setDesign }`, stored in
  `localStorage["design"]`, applied as `data-design` on `<html>` (also by the `index.html` script;
  `themeBootstrap.test.ts` checks both). The header's `DesignToggle` sits next to the theme toggle.
  - Colours: the base token blocks are Old Sana'a; `[data-design="qamariya"]` blocks override
    only the values that differ.
  - Hero: `HeroScene` renders `SanaaScene` (skyline) or `QamariyaScene` (wall and light beams);
    in Qamariya the portrait sits in `HeroWindow` (arched window, panes light on load).
  - Qamariya-only motion, scoped in CSS with `[data-design="qamariya"]`: section ornaments light
    pane by pane on scroll (`QamariyaMark.css`), cards catch light under the pointer (`Card.css`,
    `useCardSpotlight`).
- `tokens.css` layers: brand palette → semantic tokens → glass → scene → typography/shape. Arabic overrides
  (`:root:lang(ar)`) remove letter-spacing/uppercase and fake italics and loosen line-height.

### Mobile menu (`components/layout/MobileNav.tsx`)

Base UI Dialog: focus trap, Escape, scroll lock, inert background, focus return. Choosing a link
closes the dialog first and scrolls/focuses the section in `onOpenChangeComplete`, after the scroll
lock is released.

### Assets and base path

The URL path the site is served from is deployment configuration: `vite.config.ts` reads it from
the `BASE_PATH` environment variable (default `/`), and the GitHub Pages workflow sets
`/<repository-name>/`. Nothing in `src/` hard-codes it — code uses `import.meta.env.BASE_URL`.
Files in `public/` are referenced through `publicAssetUrl()` (adds the base path and URL-encodes
names with spaces/“å”). The portrait is imported from `src/assets/` by the hero component, so it is
fingerprinted and a missing file fails the build.

## How to…

### Add a project

1. Append an entry to `PROJECTS` in `src/content/projects.ts` (id, repository URL, technologies).
2. Run `yarn typecheck`: it lists each locale missing `projects.items["<id>"]`. Add `title`,
   `summary` and optionally `contributions` in `en.ts`, `sv.ts`, `ar.ts`.

### Add a page section

1. Add the id to `SECTION_IDS` in `src/app/sections.ts` (order = navigation order).
2. Create `src/features/<name>/<Name>Section.tsx` using `<Section id title>` and its own CSS file.
3. Add its text to `Messages` in `src/i18n/types.ts` and to every locale (the compiler lists gaps,
   including the new `nav` label).
4. Render it in `src/app/App.tsx` in the same position.

### Add a language

1. Add the code to `SUPPORTED_LANGUAGES` and its entry to `LANGUAGE_CONFIG` (native name, short
   label, `ltr`/`rtl`) in `src/i18n/languages.ts`.
2. Create `src/i18n/locales/<code>.ts` exporting `const <code>: Messages`, and register it in
   `locales/index.ts`.
3. If the script needs a different font, add it to the Google Fonts link in `index.html` and to the
   `--font-*` stacks in `tokens.css`.

### Add a theme or a design

Theme: add the name to `THEMES` in `src/theme/theme.ts`, add a `[data-theme="<name>"]` token block in
`tokens.css`, accept the name in the `index.html` inline script, extend `tools/contrast-check.ts`,
and decide how the toggle should expose it (it is currently a light/dark switch).

Design: add the name to `DESIGNS` in `src/theme/design.ts`, add `[data-design="<name>"]` override
blocks (light and dark) in `tokens.css`, accept it in the `index.html` script, add it to `DESIGNS`
in `tools/contrast-check.ts`, and replace the two-way `DesignToggle` with a choice of designs.

## Deployment

`.github/workflows/deploy.yml` runs lint, typecheck, tests, the contrast check and the build on
every push and pull request, and deploys `main` to GitHub Pages.

**One-time setting:** Settings → Pages → Build and deployment → Source: **GitHub Actions**.
(Before this refactor Pages served the repository root directly; that no longer works, because
the root `index.html` is now Vite's source entry, not a built page.)

The output in `dist/` is a plain static site with no host-specific behaviour, so it can move:

- **Custom domain on GitHub Pages:** add `public/CNAME` containing the domain and set
  `BASE_PATH: /` in the workflow.
- **Another static host** (Netlify, Cloudflare Pages, Vercel, …): build command `yarn build`,
  output directory `dist`, `BASE_PATH` unset (or the sub-path, if any).
- **Multiple routes later** (articles, courses): hosts need a fallback to `index.html` for deep
  links. GitHub Pages has none, so either use a host with rewrites or add a `404.html` fallback.

## Future extensions (designed for, not built)

The site is meant to grow into a publishing and learning platform. These are the intended
extension points, so that growth does not require a rewrite.

### Content stays plain data

`src/content/` and `src/i18n/locales/` contain framework-free TypeScript only (no React, no image
or CSS imports — enforced by `contentBoundary.test.ts`). The same typed data can therefore feed a
build-time search index, a sitemap, or a server-side AI assistant without going through React.

### AI assistant (built)

Implemented — see [ASSISTANT.md](ASSISTANT.md) for setup, deployment, costs and internals. In short:
the chat UI (`src/features/assistant/`) talks to a backend (`server/`, deployed as a Cloudflare
Worker) through a small typed contract; the backend talks to the AI model (by default Cloudflare Workers AI through a keyless binding)
through the `AssistantProvider` interface, so the provider can change without touching the UI.
**Never put API keys in `VITE_*` variables** — Vite inlines those into the public bundle.

### Articles / blog

- Add routing first (TanStack Router, per the agreed stack) — the first real need for it.
- Store articles as files, one per language, e.g. `src/content/articles/<slug>/<lang>.mdx`, with
  typed front matter: `title`, `summary`, `publishedAt`, `updatedAt`, `category`, `tags`,
  `language`. A typed `ArticleMeta` interface keeps listings and metadata checkable.
- MDX support can be added with the official MDX plugin (`@mdx-js/rollup`, which works in Vite); no CMS or database is needed
  until editing outside the repository becomes a requirement.

### Learning platform

Courses, modules and lessons can follow the same typed-content pattern (`src/content/courses/`).
Student accounts, progress, quizzes and certificates require authentication and storage, i.e. a
backend and a host other than GitHub Pages. They should be added as their own features with their
own service interfaces, leaving the portfolio sections untouched.

## Accessibility notes

- Skip link, landmarks, one `h1`, no skipped heading levels (tested).
- Visible focus ring from tokens; programmatic focus targets (`tabIndex={-1}`) have no ring.
- Language buttons expose short label + native name; theme and design toggles are
  pressed/not-pressed buttons ("Dark theme", "Qamariya design").
- External links announce "(opens in a new tab)"; repository links include the project name.
- `prefers-reduced-motion` disables smooth scrolling and transitions.
- Contrast: see `docs/contrast-report.md` (all required pairings pass in both designs and both
  themes, including text under the faint glass light).
