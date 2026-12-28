/**
 * Single source of truth for the New Year season window:
 * Dec 26 – Jan 5 in the visitor's local timezone.
 *
 * Imported by the holiday provider, the modal/note, and the inline pre-paint
 * script in `layout.tsx`, so the server-rendered script and client state can
 * never drift apart.
 */
export const SEASON_START_MONTH = 11; // December
export const SEASON_START_DAY = 26;
export const SEASON_END_MONTH = 0; // January
export const SEASON_END_DAY = 5;

export function isSeasonWindow(date: Date = new Date()): boolean {
  const month = date.getMonth();
  const day = date.getDate();
  return (
    (month === SEASON_START_MONTH && day >= SEASON_START_DAY) ||
    (month === SEASON_END_MONTH && day <= SEASON_END_DAY)
  );
}

/** Original name kept for the footer note and season helpers. */
export const isHolidayWindow = isSeasonWindow;
export const isNewYearWindow = isSeasonWindow;

/** Boolean expression for the pre-paint inline script (`m` month, `day` date). */
export const SEASON_SCRIPT_CONDITION = `((m===${SEASON_START_MONTH}&&day>=${SEASON_START_DAY})||(m===${SEASON_END_MONTH}&&day<=${SEASON_END_DAY}))`;

/** e.g. "2026 → 2027" — handles the Jan 1–5 side of the transition. */
export function getNewYearTransition(date: Date = new Date()): {
  from: number;
  to: number;
} {
  const from =
    date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();
  return { from, to: from + 1 };
}
