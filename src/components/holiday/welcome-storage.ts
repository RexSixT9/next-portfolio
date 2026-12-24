export const WELCOME_SEEN_KEY = "holiday-welcome-seen";

export function getSeenSnapshot(): boolean {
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
  try {
    window.sessionStorage.setItem(WELCOME_SEEN_KEY, "1");
  } catch {
    // Storage may be blocked; dismissed state still holds for this page load.
  }
}
