import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "dsdc-ach-checklist-complete", name: "Checklist complete", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "dsdc-ach-trophy-collection-complete", name: "Trophy collection complete", tier: "gold", why: "Finish all 57 matching checklist objectives", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 57, ladder: "trophy" } },
  { id: "dsdc-ach-chip-collection-complete", name: "Chip collection complete", tier: "gold", why: "Finish all 56 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "chip" }, count: "completed" }, atLeast: 56, ladder: "chip" } },
  { id: "dsdc-ach-star-collection-complete", name: "Star collection complete", tier: "gold", why: "Finish all 36 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "star" }, count: "completed" }, atLeast: 36, ladder: "star" } },
  { id: "dsdc-ach-challenge-collection-complete", name: "Challenge collection complete", tier: "gold", why: "Finish all 32 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "challenge" }, count: "completed" }, atLeast: 32, ladder: "challenge" } },
  { id: "dsdc-ach-structure-collection-complete", name: "Structure collection complete", tier: "gold", why: "Finish all 24 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "structure" }, count: "completed" }, atLeast: 24, ladder: "structure" } },

  // --- Silver ---
  { id: "dsdc-ach-trophy-milestone", name: "Trophy milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 28, ladder: "trophy" } },
  { id: "dsdc-ach-chip-milestone", name: "Chip milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "chip" }, count: "completed" }, atLeast: 28, ladder: "chip" } },
  { id: "dsdc-ach-star-milestone", name: "Star milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "star" }, count: "completed" }, atLeast: 18, ladder: "star" } },
  { id: "dsdc-ach-challenge-milestone", name: "Challenge milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "challenge" }, count: "completed" }, atLeast: 16, ladder: "challenge" } },
  { id: "dsdc-ach-structure-milestone", name: "Structure milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "structure" }, count: "completed" }, atLeast: 12, ladder: "structure" } },
] satisfies Achievement[];

export default achievements;
