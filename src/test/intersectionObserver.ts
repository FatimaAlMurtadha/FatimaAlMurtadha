import { vi } from "vitest";

/**
 * jsdom has no IntersectionObserver. This stand-in records what each observer
 * watches, so a test can decide when an element "scrolls into view".
 */
interface FakeObserver {
  callback: IntersectionObserverCallback;
  targets: Set<Element>;
}

export function installIntersectionObserverMock() {
  const observers = new Set<FakeObserver>();

  class FakeIntersectionObserver {
    readonly root = null;
    readonly rootMargin = "";
    readonly thresholds: readonly number[] = [];
    private readonly record: FakeObserver;

    constructor(callback: IntersectionObserverCallback) {
      this.record = { callback, targets: new Set() };
      observers.add(this.record);
    }
    observe(target: Element) {
      this.record.targets.add(target);
    }
    unobserve(target: Element) {
      this.record.targets.delete(target);
    }
    disconnect() {
      observers.delete(this.record);
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);

  return {
    /** Simulates `element` scrolling into view. */
    reveal(element: Element) {
      for (const observer of [...observers]) {
        if (!observer.targets.has(element)) continue;
        const entry = { isIntersecting: true, target: element } as IntersectionObserverEntry;
        observer.callback([entry], {} as IntersectionObserver);
      }
    },
  };
}
