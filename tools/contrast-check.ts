#!/usr/bin/env node
/**
 * WCAG 2.2 contrast verification for the Qamariya design tokens.
 *
 * Reads src/styles/tokens.css, resolves every semantic token for each design
 * (Old Sana'a, Qamariya) in both themes, and checks each foreground/background
 * pairing actually used by the site, including text under faint glass light.
 *
 *   yarn check:contrast    -> prints report, exits 1 on failure
 *   yarn report:contrast   -> also writes docs/contrast-report.md
 *
 * No dependencies. Runs as TypeScript via Node 22's built-in type stripping.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src", "styles", "tokens.css"), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);

/* ---------- parse tokens ------------------------------------------------ */
type TokenMap = Record<string, string>;
interface Attributes {
  theme: string;
  design: string;
}

/** Every rule in the file: its selectors and custom-property declarations. */
const RULES = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors = "", body = ""]) => {
  const decls: TokenMap = {};
  for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (name !== undefined && value !== undefined) decls[name] = value.trim();
  }
  return { selectors: selectors.split(",").map((sel) => sel.trim()), decls };
});

/**
 * Specificity of a selector that applies to <html> with these attributes, or
 * null if it does not apply. Supports the forms tokens.css uses: `:root` and
 * chains of `[data-…="…"]`.
 */
function specificity(selector: string, attrs: Attributes): number | null {
  if (selector === ":root") return 1;
  const parts = [...selector.matchAll(/\[data-(\w+)="([\w-]+)"\]/g)];
  if (parts.length === 0 || parts.map(([part]) => part).join("") !== selector) return null;
  const ok = parts.every(([, key, value]) => attrs[key as keyof Attributes] === value);
  return ok ? parts.length : null;
}

/** The cascade: highest specificity wins, later rules win ties. */
function tokensFor(attrs: Attributes): TokenMap {
  const winners: Record<string, { rank: number; value: string }> = {};
  RULES.forEach(({ selectors, decls }, order) => {
    const matched = selectors
      .map((sel) => specificity(sel, attrs))
      .filter((x): x is number => x !== null);
    if (matched.length === 0) return;
    const rank = Math.max(...matched) * 10_000 + order;
    for (const [name, value] of Object.entries(decls)) {
      const current = winners[name];
      if (current === undefined || rank >= current.rank) winners[name] = { rank, value };
    }
  });
  return Object.fromEntries(Object.entries(winners).map(([name, { value }]) => [name, value]));
}

function resolver(raw: TokenMap): (name: string) => string {
  const resolve = (name: string, seen = new Set<string>()): string => {
    if (seen.has(name)) throw new Error(`Cycle at ${name}`);
    seen.add(name);
    const v = raw[name];
    if (v === undefined) throw new Error(`Unknown token ${name}`);
    const ref = v.match(/^var\((--[\w-]+)\)$/)?.[1];
    return ref !== undefined ? resolve(ref, seen) : v;
  };
  return resolve;
}

const DESIGNS = { sanaa: "Old Sana'a", qamariya: "Qamariya" } as const;
const THEMES = { light: "Light", dark: "Dark" } as const;
/** One resolver per design × theme, keyed by its report heading. */
const themes: Record<string, (name: string) => string> = {};
for (const [design, designName] of Object.entries(DESIGNS)) {
  for (const [theme, themeName] of Object.entries(THEMES)) {
    themes[`${designName} — ${themeName}`] = resolver(tokensFor({ design, theme }));
  }
}
const resolverFor = (design: keyof typeof DESIGNS, theme: keyof typeof THEMES) => {
  const resolve = themes[`${DESIGNS[design]} — ${THEMES[theme]}`];
  if (resolve === undefined) throw new Error(`No tokens for ${design}/${theme}`);
  return resolve;
};

/* ---------- WCAG maths -------------------------------------------------- */
function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}
function luminance(hex: string): number {
  const h = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Not a 6-digit hex colour: ${hex}`);
  const byte = (offset: number) => parseInt(h.slice(offset, offset + 2), 16);
  return 0.2126 * channel(byte(0)) + 0.7152 * channel(byte(2)) + 0.0722 * channel(byte(4));
}
function ratio(a: string, b: string): number {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

/** `tint` over `base` at `alpha` (0–1), as a 6-digit hex colour. */
function blend(base: string, tint: string, alpha: number): string {
  const rgb = (hex: string) =>
    [0, 2, 4].map((o) => parseInt(hex.replace("#", "").slice(o, o + 2), 16));
  const [b, t] = [rgb(base), rgb(tint)];
  return `#${b
    .map((v, i) => Math.round(v * (1 - alpha) + (t[i] ?? 0) * alpha))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
}

/* ---------- pairings ---------------------------------------------------- */
// [group, label, foreground token, background token, required ratio, note?]
const TEXT = 4.5;
const UI = 3;
/** Ratio 1 marks an informational row (decorative / not relied upon); the note says why. */
type Pair = readonly [
  group: string,
  label: string,
  fg: string,
  bg: string,
  required: number,
  note?: string,
];
const PAIRS: readonly Pair[] = [
  ["Text", "Primary text", "--color-text-primary", "--color-background", TEXT],
  ["Text", "Primary text on card", "--color-text-primary", "--color-surface", TEXT],
  ["Text", "Primary text on alt surface", "--color-text-primary", "--color-surface-alt", TEXT],
  ["Text", "Secondary text", "--color-text-secondary", "--color-background", TEXT],
  ["Text", "Secondary text on card", "--color-text-secondary", "--color-surface", TEXT],
  ["Text", "Secondary text on alt surface", "--color-text-secondary", "--color-surface-alt", TEXT],
  ["Text", "Brand heading", "--color-text-brand", "--color-background", TEXT],
  ["Text", "Brand heading on card", "--color-text-brand", "--color-card-bg", TEXT],
  ["Text", "Secondary label on page", "--color-label-secondary", "--color-background", TEXT],
  ["Text", "Secondary label on card", "--color-label-secondary", "--color-card-bg", TEXT],
  [
    "Text",
    "Secondary label on alt surface",
    "--color-label-secondary",
    "--color-card-bg-alt",
    TEXT,
  ],
  ["Text", "Accent label on page", "--color-label-accent", "--color-background", TEXT],
  ["Text", "Accent label on card", "--color-label-accent", "--color-card-bg", TEXT],
  ["Text", "Accent label on alt surface", "--color-label-accent", "--color-card-bg-alt", TEXT],
  ["Text", "Selected text (::selection)", "--color-selection-text", "--color-selection-bg", TEXT],

  ["Links", "Link on page", "--color-link", "--color-background", TEXT],
  ["Links", "Link on card", "--color-link", "--color-card-bg", TEXT],
  ["Links", "Link hover on page", "--color-link-hover", "--color-background", TEXT],
  ["Links", "Link hover on card", "--color-link-hover", "--color-card-bg", TEXT],
  [
    "Links",
    "Link vs. surrounding body text (card)",
    "--color-link",
    "--color-text-primary",
    1,
    "Not relied on: links in running text are underlined (WCAG 1.4.1).",
  ],

  ["Navigation", "Nav item", "--color-nav-text", "--color-header-bg", TEXT],
  ["Navigation", "Nav item hover", "--color-nav-text-hover", "--color-header-bg", TEXT],
  ["Navigation", "Nav item active", "--color-nav-text-active", "--color-header-bg", TEXT],
  ["Navigation", "Active indicator bar", "--color-nav-indicator", "--color-header-bg", UI],
  ["Navigation", "Drawer link", "--color-text-primary", "--color-drawer-bg", TEXT],
  ["Navigation", "Drawer link active/hover", "--color-nav-text-active", "--color-drawer-bg", TEXT],

  [
    "Buttons",
    "Primary button text",
    "--color-button-primary-text",
    "--color-button-primary-bg",
    TEXT,
  ],
  [
    "Buttons",
    "Primary button text (hover)",
    "--color-button-primary-text",
    "--color-button-primary-bg-hover",
    TEXT,
  ],
  ["Buttons", "Primary button vs. page", "--color-button-primary-bg", "--color-background", UI],
  [
    "Buttons",
    "Accent button text (outline, on card)",
    "--color-button-accent-text",
    "--color-card-bg",
    TEXT,
  ],
  [
    "Buttons",
    "Accent button border vs. card",
    "--color-button-accent-border",
    "--color-card-bg",
    UI,
  ],
  [
    "Buttons",
    "Accent button text (hover, filled)",
    "--color-button-accent-text-hover",
    "--color-button-accent-bg-hover",
    TEXT,
  ],
  [
    "Buttons",
    "Accent button text (filled, accent-hover)",
    "--color-button-text",
    "--color-accent-hover",
    TEXT,
  ],

  ["Controls", "Control text", "--color-control-text", "--color-control-bg", TEXT],
  [
    "Controls",
    "Control text (hover)",
    "--color-control-text-hover",
    "--color-control-bg-hover",
    TEXT,
  ],
  ["Controls", "Control border vs. page", "--color-control-border", "--color-background", UI],
  [
    "Controls",
    "Control border vs. control fill",
    "--color-control-border",
    "--color-control-bg",
    UI,
  ],
  [
    "Controls",
    "Control border (hover) vs. page",
    "--color-control-border-hover",
    "--color-background",
    UI,
  ],
  ["Controls", "Selected control text", "--color-selected-text", "--color-selected-bg", TEXT],
  ["Controls", "Selected control vs. page", "--color-selected-bg", "--color-background", UI],
  [
    "Controls",
    "Selected control text (hover)",
    "--color-selected-text",
    "--color-selected-bg-hover",
    TEXT,
  ],
  [
    "Controls",
    "Disabled text",
    "--color-disabled-text",
    "--color-disabled-bg",
    TEXT,
    "Disabled controls are exempt from 1.4.3; kept legible anyway.",
  ],

  ["Forms", "Input text", "--color-input-text", "--color-input-bg", TEXT],
  ["Forms", "Placeholder", "--color-input-placeholder", "--color-input-bg", TEXT],
  ["Forms", "Input border vs. page", "--color-input-border", "--color-background", UI],
  ["Forms", "Input border vs. input fill", "--color-input-border", "--color-input-bg", UI],
  ["Forms", "Input border (focus)", "--color-input-border-focus", "--color-input-bg", UI],

  ["Focus", "Focus ring vs. page", "--color-focus-ring", "--color-background", UI],
  ["Focus", "Focus ring vs. card", "--color-focus-ring", "--color-card-bg", UI],
  ["Focus", "Focus ring vs. alt surface", "--color-focus-ring", "--color-surface-alt", UI],
  [
    "Focus",
    "Focus ring vs. primary button (offset gap)",
    "--color-focus-ring",
    "--color-button-primary-bg",
    1,
    "Ring is drawn with a 3px offset, so it sits on the page colour, not the button.",
  ],

  ["Code editor", "Code text", "--color-code-text", "--color-code-bg", TEXT],
  ["Code editor", "Keyword", "--color-code-keyword", "--color-code-bg", TEXT],
  ["Code editor", "String", "--color-code-string", "--color-code-bg", TEXT],
  ["Code editor", "Comment", "--color-code-comment", "--color-code-bg", TEXT],
  ["Code editor", "File name", "--color-code-comment", "--color-code-bar", TEXT],
  ["Assistant", "Visitor message", "--color-chat-visitor-text", "--color-chat-visitor-bg", TEXT],
  [
    "Assistant",
    "Assistant message",
    "--color-chat-assistant-text",
    "--color-chat-assistant-bg",
    TEXT,
  ],
  ["Assistant", "Muted text in panel", "--color-text-muted", "--color-chat-panel-bg", TEXT],
  ["Assistant", "Link in assistant message", "--color-link", "--color-chat-assistant-bg", TEXT],
  ["Assistant", "Launcher vs. page", "--color-button-primary-bg", "--color-background", UI],
  ["Assistant", "Launcher icon", "--color-button-primary-text", "--color-button-primary-bg", UI],
  [
    "Assistant",
    "Panel edge vs. page",
    "--color-card-border",
    "--color-background",
    1,
    "Decorative: the panel is also separated by its shadow and fill.",
  ],
  ["Highlight", "Highlight pill text", "--color-highlight-text", "--color-highlight-bg", TEXT],
  [
    "Highlight",
    "Highlight pill text (hover)",
    "--color-highlight-text",
    "--color-highlight-bg-hover",
    TEXT,
  ],
  ["Hero scene", "Name on sky", "--color-text-heading", "--scene-sky-top", TEXT],
  ["Hero scene", "Body text on sky", "--color-text-primary", "--scene-sky-top", TEXT],
  ["Hero scene", "Muted text on sky", "--color-text-muted", "--scene-sky-top", TEXT],
  ["Hero scene", "Role (brand) on sky", "--color-text-brand", "--scene-sky-top", TEXT],
  ["Hero scene", "Body text on mid sky", "--color-text-primary", "--scene-sky-mid", TEXT],
  ["Hero scene", "Muted text on mid sky", "--color-text-muted", "--scene-sky-mid", TEXT],
  ["Hero scene", "Role (brand) on mid sky", "--color-text-brand", "--scene-sky-mid", TEXT],
  ["Hero scene", "Body text on far hill", "--color-text-primary", "--scene-hill-far", TEXT],
  ["Hero scene", "Muted text on far hill", "--color-text-muted", "--scene-hill-far", TEXT],
  ["Hero scene", "Muted text on mid hill", "--color-text-muted", "--scene-hill-mid", TEXT],
  ["Hero scene", "Link/icon on far hill", "--color-link", "--scene-hill-far", TEXT],
  ["Hero scene", "Link/icon on mid hill", "--color-link", "--scene-hill-mid", TEXT],
  ["Hero scene", "Control border on mid hill", "--color-control-border", "--scene-hill-mid", UI],
  ["Status", "Success text", "--color-success", "--color-status-bg", TEXT],
  ["Status", "Warning text", "--color-warning", "--color-status-bg", TEXT],
  ["Status", "Error text", "--color-error", "--color-status-bg", TEXT],
  ["Status", "Error text on page", "--color-error", "--color-background", TEXT],

  [
    "Decorative",
    "Card accent glow (primary)",
    "--color-card-accent-primary",
    "--color-card-bg",
    UI,
  ],
  [
    "Decorative",
    "Card accent glow (secondary)",
    "--color-card-accent-secondary",
    "--color-card-bg",
    UI,
  ],
  ["Decorative", "Section rule", "--color-rule-secondary", "--color-background", UI],
  [
    "Decorative",
    "Card border",
    "--color-card-border",
    "--color-background",
    1,
    "Decorative only: cards are also separated by fill + shadow; not an essential boundary.",
  ],
  [
    "Decorative",
    "Ornament (amber)",
    "--color-ornament",
    "--color-background",
    1,
    "Decorative only (1.4.11 does not apply). Never used for text.",
  ],
  [
    "Decorative",
    "Amber decoration as text (NOT USED)",
    "--color-decorative",
    "--color-background",
    TEXT,
    "Reference only: shows why the decorative amber is never used for text in the light theme.",
  ],
];

/* ---------- run --------------------------------------------------------- */
interface Row {
  theme: string;
  group: string;
  label: string;
  fg: string;
  bg: string;
  f: string;
  b: string;
  r: number;
  required: number;
  note: string;
  result: string;
}
const rows: Row[] = [];
let failures = 0;
/*
 * Faint glass light behind text: the cards' resting glow / pointer light (14%
 * of a glass or accent colour over the card, both designs) and the hero light
 * beams (--scene-beam-opacity over the wall, designs that have beams). For
 * each background the worst text colour under the worst glass colour is shown.
 */
const GLASS = ["ruby", "cobalt", "emerald", "amber", "teal"].map((g) => `--glass-${g}`);
const CARD_TINTS = [
  ...GLASS,
  "--color-card-accent-primary",
  "--color-card-accent-secondary",
  "--color-card-accent-decorative",
];
const TEXT_ON_LIGHT = [
  "--color-text-primary",
  "--color-text-muted",
  "--color-text-heading",
  "--color-text-brand",
  "--color-link",
  "--color-label-secondary",
  "--color-label-accent",
];
const CARD_LIGHT = 0.14;
interface TintRow {
  label: string;
  bg: string;
  /** Every light colour that can fall on this background. */
  tints: readonly string[];
  /** Text colours used on it (default: every text colour). */
  texts?: readonly string[];
  alpha: (resolve: (name: string) => string) => number | null;
  note?: string;
}
const TINT_ROWS: readonly TintRow[] = [
  {
    label: "Text on card under glass light",
    bg: "--color-card-bg",
    tints: CARD_TINTS,
    alpha: () => CARD_LIGHT,
  },
  {
    label: "Text on alt card under glass light",
    bg: "--color-card-bg-alt",
    // The only muted card (About note) has the secondary accent, so its glow
    // and pointer light are always that colour. A new muted card with another
    // accent must be added here.
    tints: ["--color-card-accent-secondary"],
    // Its text: accent title, body text (and muted text, for margin). No
    // links: brand/link colour reaches only 4.37:1 here in Old Sana'a dark.
    texts: ["--color-label-accent", "--color-text-primary", "--color-text-muted"],
    alpha: () => CARD_LIGHT,
    note: "Muted cards: only the About note (accent title, body text); it glows in the secondary accent.",
  },
  ...["--scene-sky-top", "--scene-sky-mid", "--scene-hill-mid"].map((bg) => ({
    label: `Hero text on ${bg.replace("--scene-", "")} under a light beam`,
    bg,
    tints: GLASS,
    alpha: (resolve: (name: string) => string) => {
      try {
        return Number.parseFloat(resolve("--scene-beam-opacity"));
      } catch {
        return null; // This design has no light beams.
      }
    },
  })),
];

for (const [theme, resolve] of Object.entries(themes)) {
  for (const { label, bg, tints, texts = TEXT_ON_LIGHT, alpha: alphaOf, note } of TINT_ROWS) {
    const alpha = alphaOf(resolve);
    if (alpha === null) continue;
    let worst = { r: Number.POSITIVE_INFINITY, fg: "", tint: "", f: "", b: "" };
    for (const tint of tints) {
      const b = blend(resolve(bg), resolve(tint), alpha);
      for (const fg of texts) {
        const f = resolve(fg);
        const r = ratio(f, b);
        if (r < worst.r) worst = { r, fg, tint, f, b };
      }
    }
    const pass = worst.r + 1e-9 >= TEXT;
    if (!pass) failures++;
    rows.push({
      theme,
      group: "Glass light",
      label: `${label} (worst case)`,
      fg: worst.fg,
      bg: `${bg}\` + ${Math.round(alpha * 100)}% \`${worst.tint}`,
      f: worst.f.toUpperCase(),
      b: worst.b.toUpperCase(),
      r: worst.r,
      required: TEXT,
      note: note ?? `Worst of ${tints.length} light colours × ${texts.length} text colours.`,
      result: pass ? "Pass" : "FAIL",
    });
  }
  for (const [group, label, fg, bg, required, note = ""] of PAIRS) {
    const f = resolve(fg),
      b = resolve(bg);
    const r = ratio(f, b);
    const informational = required === 1;
    const referenceOnly = label.includes("NOT USED");
    const pass = r + 1e-9 >= required;
    if (!pass && !referenceOnly) failures++;
    rows.push({
      theme,
      group,
      label,
      fg,
      bg,
      f: f.toUpperCase(),
      b: b.toUpperCase(),
      r,
      required,
      note,
      result: informational
        ? "Info"
        : referenceOnly
          ? pass
            ? "Pass"
            : "Fail (unused)"
          : pass
            ? "Pass"
            : "FAIL",
    });
  }
}

const fmt = (r: number): string => `${r.toFixed(2)}:1`;
const req = (x: number): string => (x === 1 ? "—" : `${x}:1`);
let md = `# Contrast Verification Report — Qamariya

Generated by \`yarn report:contrast\` from \`src/styles/tokens.css\`.
Do not edit by hand.

Method: WCAG 2.2 relative luminance
(\`L = 0.2126 R + 0.7152 G + 0.0722 B\`, sRGB channels linearised) and
contrast ratio \`(L1 + 0.05) / (L2 + 0.05)\`.
Thresholds: 4.5:1 normal text (1.4.3), 3:1 large text and essential
non-text UI (1.4.11). Rows marked "—" are informational
(decorative or not relied upon; reason in Notes).

**Result: ${failures === 0 ? "all required pairings pass" : `${failures} required pairing(s) FAIL`}** in both designs and both themes.

`;
for (const theme of Object.keys(themes)) {
  md += `## ${theme} theme\n\n| Group | Pairing | Foreground | Background | Ratio | Required | Result | Notes |\n|---|---|---|---|---|---|---|---|\n`;
  for (const x of rows.filter((r) => r.theme === theme)) {
    md += `| ${x.group} | ${x.label} | \`${x.fg}\` ${x.f} | \`${x.bg}\` ${x.b} | ${fmt(x.r)} | ${req(x.required)} | ${x.result} | ${x.note} |\n`;
  }
  md += "\n";
}

const light = resolverFor("sanaa", "light");
const dark = resolverFor("sanaa", "dark");
const glassLight = resolverFor("qamariya", "light");
const glassDark = resolverFor("qamariya", "dark");
md += `## Design decisions for WCAG

| Calculated | Resolution |
|---|---|
| Border on background: Old Sana'a light ${fmt(ratio(light("--color-border"), light("--color-background")))}, dark ${fmt(ratio(dark("--color-border"), dark("--color-background")))}; Qamariya light ${fmt(ratio(glassLight("--color-border"), glassLight("--color-background")))}, dark ${fmt(ratio(glassDark("--color-border"), glassDark("--color-background")))} (< 3:1) | The brand border is used only for decorative card edges and dividers. Essential control and input boundaries use \`--color-control-border\` (secondary text colour). |
| Lamp amber on light background ${fmt(ratio(light("--color-decorative"), light("--color-background")))} | Amber is decoration only (ornaments, light pools), never text. As a button fill it carries dark ink (\`--color-highlight-text\`). |
| Qamariya glass colours (\`--glass-*\`) | Decoration only: window panes, ornaments, glows and timeline dots. Never text, never the only way to tell things apart. Text uses the semantic colours above. |
| Coloured light (card glow, Qamariya hero beams and card light) | The only place glass colour sits behind text, always as a faint tint: 14% over a card, \`--scene-beam-opacity\` over the hero wall. Checked above ("Glass light" rows) with every light colour and every text colour. Beams are hidden on narrow screens, where text spans the whole wall. |
| Teal, emerald and cobalt as text on light | Deepened variants (\`--color-accent\`, \`--color-secondary\`) pass on every light surface, sky, hill, wall and floor; the brighter glass versions are decoration only. |
`;

console.log(md);
const reportPath = join(root, "docs", "contrast-report.md");
if (!process.argv.includes("--write")) {
  // Keep the committed report honest: it must match the current tokens.
  let committed = "";
  try {
    committed = readFileSync(reportPath, "utf8");
  } catch {
    // Missing report is reported below as stale.
  }
  if (committed !== md) {
    console.error("docs/contrast-report.md is out of date: run `yarn report:contrast`.");
    process.exit(1);
  }
}
if (process.argv.includes("--write")) {
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(reportPath, md);
  console.error("Wrote docs/contrast-report.md");
}
process.exit(failures ? 1 : 0);
