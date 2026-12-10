import { useEffect } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Cards catch a soft glass-coloured light under the pointer, like sunlight
 * through a qamariya. One delegated listener on the document; writes
 * --spot-x / --spot-y (px, relative to the card) and toggles .is-spotlit,
 * read by Card.css in the Qamariya design (no visible effect otherwise).
 * The tint is the same 14% as the cards' resting glow, so text contrast is
 * unchanged. Mouse/trackpad only, off for reduced motion.
 */
export function useCardSpotlight(cardSelector = ".card"): void {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let current: HTMLElement | null = null;
    let frame = 0;
    const release = () => {
      current?.classList.remove("is-spotlit");
      current = null;
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>(cardSelector) ?? null;
      if (card !== current) {
        release();
        current = card;
        card?.classList.add("is-spotlit");
      }
      if (card === null) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${Math.round(event.clientX - box.left)}px`);
        card.style.setProperty("--spot-y", `${Math.round(event.clientY - box.top)}px`);
      });
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      release();
    };
  }, [cardSelector, reducedMotion]);
}
