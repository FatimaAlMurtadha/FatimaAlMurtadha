/**
 * Read/write a visitor preference (theme, language) in localStorage.
 *
 * Storage can be unavailable (privacy modes, blocked site data, embedded
 * contexts), in which case reading throws. That is an expected environment
 * limitation rather than an application error: preferences then simply
 * don't persist and the site falls back to its defaults.
 */
export function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // See module comment: the choice still applies for this visit.
  }
}
