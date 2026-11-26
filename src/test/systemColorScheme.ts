/**
 * jsdom has no `matchMedia`. This controllable stand-in lets tests set the
 * OS colour-scheme preference and simulate it changing while the app runs.
 */
type Listener = EventListenerOrEventListenerObject;

const DARK_QUERY = "(prefers-color-scheme: dark)";
let prefersDark = false;
const listeners = new Set<Listener>();

export function installMatchMediaMock(): void {
  window.matchMedia = (query: string): MediaQueryList => ({
    media: query,
    get matches() {
      return query === DARK_QUERY && prefersDark;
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

export function setSystemPrefersDark(value: boolean): void {
  prefersDark = value;
  const event = new Event("change");
  for (const listener of listeners) {
    if (typeof listener === "function") listener(event);
    else listener.handleEvent(event);
  }
}

export function resetSystemColorScheme(): void {
  prefersDark = false;
  listeners.clear();
}
