import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "smm2-ach-story-mode-complete", name: "Story Mode complete", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "smm2-ach-all-character-jobs", name: "All character jobs", tier: "gold", badge: "flag", when: { count: { match: { entryKind: "character-job" } }, atLeast: 30 } },
  { id: "smm2-ach-taskmasters-full-list", name: "Taskmaster’s full list", tier: "gold", badge: "trophy", when: { count: { match: { entryKind: "numbered-job" } }, atLeast: 90 } },
  { id: "smm2-ach-builder-mario-statue-complete", name: "Builder Mario Statue complete", tier: "gold", badge: "coin", when: { done: "smm2-statue" } },

  // --- Silver ---
  { id: "smm2-ach-castle-restored", name: "Castle restored", tier: "silver", badge: "key", when: { done: "smm2-castle" } },
  { id: "smm2-ach-both-course-maker-unlocks", name: "Both Course Maker unlocks", tier: "silver", badge: "flower", when: { count: { match: { entryKind: "course-part" } }, atLeast: 2 } },

  // --- Bronze ---
  { id: "smm2-ach-ten-job-clears", name: "Ten job clears", tier: "bronze", badge: "star", when: { count: { match: { entryKind: "numbered-job" } }, atLeast: 10 } },
  { id: "smm2-ach-first-assignment", name: "First assignment", tier: "bronze", badge: "flag", when: { done: "smm2-job-01-a-downhill-battle" } },
] satisfies Achievement[];

export default achievements;
