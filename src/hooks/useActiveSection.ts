import { useEffect, useState } from "react";

/**
 * Returns the id of the section currently in the middle band of the viewport,
 * for highlighting the matching navigation link. Returns null until known.
 *
 * `sectionIds` should be a stable (module-level) array.
 */
export function useActiveSection<Id extends string>(sectionIds: readonly Id[]): Id | null {
  const [activeId, setActiveId] = useState<Id | null>(null);

  useEffect(() => {
    // Not available in some test environments and very old browsers:
    // navigation still works, only the highlight is missing.
    if (typeof IntersectionObserver === "undefined") return;

    const intersecting = new Set<string>();
    const lastId = sectionIds.at(-1);

    function update() {
      // On tall screens the last section can never reach the band, because
      // the page runs out first. At the very bottom, it is the current one.
      const atPageBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      if (atPageBottom && lastId !== undefined) {
        setActiveId(lastId);
        return;
      }
      // If two sections touch the band, prefer the earlier one (page order).
      const firstVisible = sectionIds.find((id) => intersecting.has(id));
      if (firstVisible !== undefined) setActiveId(firstVisible);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) intersecting.add(entry.target.id);
          else intersecting.delete(entry.target.id);
        }
        update();
      },
      // A thin horizontal band just above the vertical middle of the viewport.
      { rootMargin: "-40% 0px -55% 0px" },
    );

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element !== null) observer.observe(element);
    }
    // The observer does not fire when scrolling within the last section, so
    // reaching the page bottom is detected separately.
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [sectionIds]);

  return activeId;
}
