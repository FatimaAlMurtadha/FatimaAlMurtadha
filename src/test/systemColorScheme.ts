/**
 * jsdom has no `matchMedia`. This controllable stand-in lets tests set the
 * OS colour-scheme and reduced-motion preferences and simulate them changing
 * while the app runs.
 */
type Listener = EventListenerOrEventListenerObject;

const DARK_QUERY = "(prefers-color-scheme: dark)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
let prefersDark = false;
let prefersReducedMotion = false;
const listeners = new Set<Listener>();

export function installMatchMediaMock(): void {
  window.matchMedia = (query: string): MediaQueryList => ({
    media: query,
    get matches() {
      if (query === DARK_QUERY) return prefersDark;
      if (query === REDUCED_MOTION_QUERY) return prefersReducedMotion;
      return false;
    },
    onchange: null,
    addEventListener: (_type: string, listener: Listener) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: Listener) => {
      listeners.delete(listener);
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  });
}

function notifyListeners(): void {
  const event = new Event("change");
  for (const listener of listeners) {
    if (typeof listener === "function") listener(event);
    else listener.handleEvent(event);
  }
}

export function setSystemPrefersDark(value: boolean): void {
  prefersDark = value;
  notifyListeners();
}

export function setSystemPrefersReducedMotion(value: boolean): void {
  prefersReducedMotion = value;
  notifyListeners();
}

export function resetSystemColorScheme(): void {
  prefersDark = false;
  prefersReducedMotion = false;
  listeners.clear();
}
