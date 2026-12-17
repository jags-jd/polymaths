import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Golds re-picked 2026-12-17, hardest first. Not yet reviewed by Jan. Silver and bronze are hidden (SHOWN_TIERS).
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "dsdc-ach-checklist-complete", name: "Checklist complete", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "dsdc-ach-trophy-collection-complete", name: "Every trophy", tier: "gold", why: "All 57 trophies", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 57, ladder: "trophy" } },
  { id: "dsdc-ach-star-collection-complete", name: "Five stars everywhere", tier: "gold", why: "All 36 facilities at five stars", badge: "star", when: { count: { match: { entryKind: "star" }, count: "completed" }, atLeast: 36, ladder: "star" } },
  { id: "dsdc-ach-premium-deliveries", name: "Premium porter", tier: "gold", why: "All 80 Premium delivery milestones", badge: "flag", when: { count: { match: { trackableKind: "pips" }, section: "dsdc-premium", count: "units" }, atLeast: 80 } },
  { id: "dsdc-ach-race-s-ranks", name: "S rank on every course", tier: "gold", why: "All 12 racetrack S ranks", badge: "crown", when: { count: { match: { entryKind: "race" }, count: "completed" }, atLeast: 12 } },
  { id: "dsdc-ach-challenge-collection-complete", name: "Every drill and ranked event", tier: "gold", why: "28 firing range drills, 4 ranked events", badge: "shield", when: { count: { match: { entryKind: "challenge" }, count: "completed" }, atLeast: 32, ladder: "challenge" } },
  { id: "dsdc-ach-chip-collection-complete", name: "Every Memory Chip", tier: "gold", why: "All 56 Memory Chips", badge: "book", when: { count: { match: { entryKind: "chip" }, count: "completed" }, atLeast: 56, ladder: "chip" } },
  { id: "dsdc-ach-structure-collection-complete", name: "Master of structures", tier: "gold", why: "All 14 built, all 10 upgraded", badge: "map", when: { count: { match: { entryKind: "structure" }, count: "completed" }, atLeast: 24, ladder: "structure" } },

  // --- Silver ---
  { id: "dsdc-ach-trophy-milestone", name: "Trophy milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 28, ladder: "trophy" } },
  { id: "dsdc-ach-chip-milestone", name: "Chip milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "chip" }, count: "completed" }, atLeast: 28, ladder: "chip" } },
  { id: "dsdc-ach-star-milestone", name: "Star milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "star" }, count: "completed" }, atLeast: 18, ladder: "star" } },
  { id: "dsdc-ach-challenge-milestone", name: "Challenge milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "challenge" }, count: "completed" }, atLeast: 16, ladder: "challenge" } },
  { id: "dsdc-ach-structure-milestone", name: "Structure milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "structure" }, count: "completed" }, atLeast: 12, ladder: "structure" } },
] satisfies Achievement[];

export default achievements;
