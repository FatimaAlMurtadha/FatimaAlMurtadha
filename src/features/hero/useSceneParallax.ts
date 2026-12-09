import { type RefObject, useEffect } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

/**
 * Gives the hero sky a sense of 3D depth: its layers drift slightly with the
 * pointer. Writes --parallax-x / --parallax-y (-1…1) on the element, read by
 * HeroSection.css. Only for mouse/trackpad users who haven't asked for less
 * motion; touch devices and reduced motion get a still scene.
 */
export function useSceneParallax(ref: RefObject<HTMLElement | null>): void {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (element === null || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = element.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * 2 - 1;
        const y = ((event.clientY - box.top) / box.height) * 2 - 1;
        element.style.setProperty("--parallax-x", x.toFixed(3));
        element.style.setProperty("--parallax-y", y.toFixed(3));
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      element.style.setProperty("--parallax-x", "0");
      element.style.setProperty("--parallax-y", "0");
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, [ref, reducedMotion]);
}
