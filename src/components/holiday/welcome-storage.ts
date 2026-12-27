export const WELCOME_SEEN_KEY = "holiday-welcome-seen";

// Fallback for browsers where sessionStorage is blocked.
let seenInMemory = false;

export function getSeenSnapshot(): boolean {
  if (seenInMemory) return true;
  try {
    return window.sessionStorage.getItem(WELCOME_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/** Server snapshot is `true` so the modal never appears in SSR/hydration markup. */
export function getServerSnapshot(): boolean {
  return true;
}

export function markWelcomeSeen() {
  seenInMemory = true;
  try {
    window.sessionStorage.setItem(WELCOME_SEEN_KEY, "1");
  } catch {
    // Storage may be blocked; the in-memory flag covers this page load.
  }
}
