import { type RefObject, useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

interface RevealState {
  /** True when the element may start hidden and animate in. */
  animate: boolean;
  /** True once the element has been on screen (stays true). */
  revealed: boolean;
}

/**
 * Plays an entrance animation once, the first time an element scrolls into
 * view. Content is never left hidden: without IntersectionObserver, or when
 * the visitor prefers reduced motion, `animate` is false and content shows
 * immediately in its final state.
 */
export function useRevealOnce(ref: RefObject<Element | null>): RevealState {
  const reducedMotion = usePrefersReducedMotion();
  const canAnimate = !reducedMotion && typeof IntersectionObserver !== "undefined";
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!canAnimate || revealed || element === null) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      // Start a little before the element is fully in view.
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, canAnimate, revealed]);

  return { animate: canAnimate, revealed: !canAnimate || revealed };
}
