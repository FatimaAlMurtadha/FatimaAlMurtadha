# Portfolio — Architecture & Developer Guide

Client-side React + TypeScript single-page portfolio, deployed to GitHub Pages at
<https://fatimaalmurtadha.github.io/FatimaAlMurtadha/>.

> `README.md` is the GitHub **profile** README (it is shown on the GitHub profile page),
> so developer documentation lives here instead.

## Quick start

Requires Node 22.18+ (see `.nvmrc`; tooling scripts run TypeScript directly) and Yarn 1. With nvm: `nvm use`.

```bash
yarn install
yarn dev               # http://localhost:5173/FatimaAlMurtadha/
yarn verify            # lint + typecheck + tests + contrast check + production build
yarn preview           # serve the production build locally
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
| Build         | Vite                                                                            | `base: "/FatimaAlMurtadha/"` for GitHub Pages                                                                      |
| UI primitives | Base UI (`@base-ui/react`)                                                      | Dialog (mobile menu), Toggle, ToggleGroup, DirectionProvider                                                       |
| State         | React context + hooks                                                           | Only two pieces of global state: language and theme                                                                |
| Styling       | Plain CSS + custom properties                                                   | Tokens in `src/styles/tokens.css`; component CSS next to components                                                |
| Lint/format   | Biome                                                                           | `biome.json`                                                                                                       |
| Tests         | Vitest, Testing Library, jsdom                                                  |                                                                                                                    |
| Routing       | None                                                                            | Single page with in-page anchors. Add TanStack Router when a real second route (e.g. project detail pages) exists. |

## Directory structure

```text
index.html                  Vite entry; inline script applies the theme before first paint
public/files/               Downloadable PDFs/JPGs (stable URLs, served as-is)
src/
├── main.tsx                Entry: global CSS, sets <html lang dir>, mounts <App>
├── app/
│   ├── App.tsx             Page composition (header, sections in order, footer)
│   ├── AppProviders.tsx    Theme → Language → Base UI direction providers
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
├── theme/                  Theme names, storage, OS preference, provider + useTheme
├── hooks/useActiveSection.ts   IntersectionObserver-based nav highlight
├── lib/                    preferenceStorage (safe localStorage), publicAssetUrl (base-path URLs)
├── styles/                 tokens.css (design tokens), base.css (reset, typography, focus), global.css
└── test/                   Test setup, matchMedia stand-in, renderApp helper
tools/contrast-check.ts     Reads tokens.css and verifies WCAG ratios
```

### Separation of responsibilities

- **Content vs. text vs. UI.** `src/content/` holds ids, URLs, file paths and technology names.
  `src/i18n/locales/` holds every human-readable string, keyed by those ids.
  Feature components only combine the two; they contain no copy.
- **Language and theme are independent.** Each has its own provider, storage key and
  `<html>` attribute (`lang`/`dir` vs. `data-theme`); neither imports the other.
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
- `tokens.css` layers: brand palette → semantic tokens → typography/shape. Arabic overrides
  (`:root:lang(ar)`) remove letter-spacing/uppercase and fake italics and loosen line-height.

### Mobile menu (`components/layout/MobileNav.tsx`)

Base UI Dialog: focus trap, Escape, scroll lock, inert background, focus return. Choosing a link
closes the dialog first and scrolls/focuses the section in `onOpenChangeComplete`, after the scroll
lock is released.

### Assets and base path

Vite prefixes built assets with `/FatimaAlMurtadha/`. Files in `public/` are referenced through
`publicAssetUrl()` (adds the base path and URL-encodes names with spaces/“å”). The portrait is
imported from `src/assets/` so it is fingerprinted and a missing file fails the build.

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

### Add a theme

Add the name to `THEMES` in `src/theme/theme.ts`, add a `[data-theme="<name>"]` token block in
`tokens.css`, accept the name in the `index.html` inline script, extend `tools/contrast-check.ts`,
and decide how the toggle should expose it (it is currently a light/dark switch).

## Deployment

`.github/workflows/deploy.yml` runs lint, typecheck, tests, the contrast check and the build on
every push and pull request, and deploys `main` to GitHub Pages.

**One-time setting:** Settings → Pages → Build and deployment → Source: **GitHub Actions**.
(Before this refactor Pages served the repository root directly; that no longer works, because
the root `index.html` is now Vite's source entry, not a built page.)

## Accessibility notes

- Skip link, landmarks, one `h1`, no skipped heading levels (tested).
- Visible focus ring from tokens; programmatic focus targets (`tabIndex={-1}`) have no ring.
- Language buttons expose short label + native name; theme toggle is a pressed/not-pressed button.
- External links announce "(opens in a new tab)"; repository links include the project name.
- `prefers-reduced-motion` disables smooth scrolling and transitions.
- Contrast: see `docs/contrast-report.md` (all required pairings pass in both themes).
