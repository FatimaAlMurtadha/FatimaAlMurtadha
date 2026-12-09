import { useEffect, useRef, useState } from "react";
import { ABOUT_CODE, ABOUT_CODE_FILENAME, type CodeToken } from "../../content/aboutCode";
import { useRevealOnce } from "../../hooks/useRevealOnce";
import "./LawToCode.css";

const FULL_TEXT = ABOUT_CODE.map((token) => token.text).join("");
const CHARACTERS_PER_TICK = 2;
const TICK_MS = 28;

/** The tokens cut off after `count` characters, for the typing effect. */
function visibleTokens(count: number): CodeToken[] {
  const visible: CodeToken[] = [];
  let remaining = count;
  for (const token of ABOUT_CODE) {
    if (remaining <= 0) break;
    visible.push({ kind: token.kind, text: token.text.slice(0, remaining) });
    remaining -= token.text.length;
  }
  return visible;
}

/**
 * "From law to code": a small editor that types Fatima's background as code
 * when it scrolls into view. Screen readers get the full text at once; the
 * typing itself is decorative.
 */
export function LawToCode() {
  const figureRef = useRef<HTMLElement>(null);
  const { animate, revealed } = useRevealOnce(figureRef);
  const [typed, setTyped] = useState(0);

  // Type a couple of characters per tick until the snippet is complete.
  useEffect(() => {
    if (!animate || !revealed || typed >= FULL_TEXT.length) return;
    const timer = window.setTimeout(
      () => setTyped((count) => Math.min(count + CHARACTERS_PER_TICK, FULL_TEXT.length)),
      TICK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [animate, revealed, typed]);

  const count = animate ? typed : FULL_TEXT.length;
  const isTyping = count < FULL_TEXT.length;

  return (
    <figure ref={figureRef} className="law-to-code" dir="ltr" lang="en">
      <figcaption className="law-to-code__bar">{ABOUT_CODE_FILENAME}</figcaption>
      <pre className="law-to-code__code" aria-hidden="true">
        {visibleTokens(count).map((token, index) => (
          // Tokens never reorder, so their position is a stable key.
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered list
          <span key={index} className={`law-to-code__${token.kind}`}>
            {token.text}
          </span>
        ))}
        <span
          className={isTyping ? "law-to-code__caret" : "law-to-code__caret is-idle"}
          aria-hidden="true"
        />
      </pre>
      <pre className="visually-hidden">{FULL_TEXT}</pre>
    </figure>
  );
}
