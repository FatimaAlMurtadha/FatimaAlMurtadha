import { type RefObject, useEffect } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

const MAX_TILT_DEG = 5;

/**
 * A light 3D tilt for the cards in a list: the card under the pointer leans
 * toward it. One delegated listener on the list; writes --tilt-x / --tilt-y
 * (degrees) on the card, read by ProjectsSection.css. Mouse/trackpad only and
 * off for visitors who prefer reduced motion.
 */
export function useCardTilt(listRef: RefObject<HTMLElement | null>, cardSelector: string): void {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const list = listRef.current;
    if (list === null || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let current: HTMLElement | null = null;
    const reset = (card: HTMLElement | null) => {
      card?.style.setProperty("--tilt-x", "0deg");
      card?.style.setProperty("--tilt-y", "0deg");
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>(cardSelector) ?? null;
      if (card !== current) {
        reset(current);
        current = card;
      }
      if (card === null) return;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.setProperty("--tilt-x", `${(x * MAX_TILT_DEG * 2).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(-y * MAX_TILT_DEG * 2).toFixed(2)}deg`);
    };
    const onLeave = () => {
      reset(current);
      current = null;
    };

    list.addEventListener("pointermove", onMove);
    list.addEventListener("pointerleave", onLeave);
    return () => {
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerleave", onLeave);
      reset(current);
    };
  }, [listRef, cardSelector, reducedMotion]);
}
