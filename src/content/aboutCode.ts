/**
 * The "From law to code" snippet in the About section: who Fatima is, written
 * as code. Code is the same in every language, so it is not translated.
 * Each token is a piece of text with its syntax colour.
 */
export type CodeTokenKind = "comment" | "keyword" | "string" | "plain";

export interface CodeToken {
  kind: CodeTokenKind;
  text: string;
}

export const ABOUT_CODE_FILENAME = "fatima.ts";

export const ABOUT_CODE: readonly CodeToken[] = [
  { kind: "comment", text: "// From law and teaching to code\n" },
  { kind: "keyword", text: "const " },
  { kind: "plain", text: "fatima = {\n  background: [" },
  { kind: "string", text: '"Law"' },
  { kind: "plain", text: ", " },
  { kind: "string", text: '"Education"' },
  { kind: "plain", text: "],\n  now: " },
  { kind: "string", text: '"AI-focused full-stack developer"' },
  { kind: "plain", text: ",\n  languages: [" },
  { kind: "string", text: '"العربية"' },
  { kind: "plain", text: ", " },
  { kind: "string", text: '"English"' },
  { kind: "plain", text: ", " },
  { kind: "string", text: '"Svenska"' },
  { kind: "plain", text: "],\n  basedIn: " },
  { kind: "string", text: '"Malmö, Sweden"' },
  { kind: "plain", text: ",\n};" },
];
