/**
 * The once-per-30-days IGN rule, for showing it in settings. The database
 * enforces it (trigger `limit_ign_changes`); keep the two in step.
 * Client-safe: no server imports.
 */

export const IGN_CHANGE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** When the IGN may next change, or null if it may change now. */
export function nextIgnChangeAt(ignChangedAt: string | null, now: Date = new Date()): Date | null {
  if (!ignChangedAt) return null;
  const next = new Date(new Date(ignChangedAt).getTime() + IGN_CHANGE_DAYS * DAY_MS);
  return next > now ? next : null;
}

/** "January 3, 2027", for the settings note. UTC, so server and browser agree. */
export function formatChangeDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}
