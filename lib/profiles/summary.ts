import type { GameSummary } from "@/lib/games/my-games";
import { isComplete } from "@/lib/games/progress";

/**
 * The numbers and order on a public profile — docs/spec.md ("Profile").
 * Pure: takes the started games from `summarizeGames`.
 */

export type ProfileTotals = {
  gamesStarted: number;
  /** Games at 100%. */
  gamesComplete: number;
  /** Units done across every game (a pip or a meter step counts as one). */
  thingsDone: number;
};

export function profileTotals(started: readonly GameSummary[]): ProfileTotals {
  return {
    gamesStarted: started.length,
    gamesComplete: started.filter((s) => isComplete(s.progress)).length,
    thingsDone: started.reduce((sum, s) => sum + s.progress.done, 0),
  };
}

/** Games for the profile's boxes: furthest along first, then most recently played (as the mockup). */
export function profileGameOrder(started: readonly GameSummary[]): GameSummary[] {
  return [...started].sort(
    (a, b) => b.progress.percent - a.progress.percent || (a.lastPlayed < b.lastPlayed ? 1 : a.lastPlayed > b.lastPlayed ? -1 : 0),
  );
}

/** "Playing since November 2026", from the profile's creation time. UTC, so server and client agree. */
export function playingSince(createdAt: string): string {
  const month = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(createdAt));
  return `Playing since ${month}`;
}
