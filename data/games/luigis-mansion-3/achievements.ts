import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "lm3-ach-last-resort", name: "The Last Resort complete", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "lm3-ach-golden-poltergust", name: "Golden Poltergust", tier: "gold", badge: "trophy", when: { done: "lm3-gear-poltergust" } },
  { id: "lm3-ach-gem-collection", name: "All 102 gems", tier: "gold", badge: "gem", when: { done: "lm3-goal-all-gems" } },
  { id: "lm3-ach-rank-a", name: "Rank A hotel", tier: "gold", badge: "coin", when: { done: "lm3-rank-a" } },

  // --- Silver ---
  { id: "lm3-ach-boo-collection", name: "All 16 Boos", tier: "silver", badge: "skull", when: { done: "lm3-goal-all-boos" } },
  { id: "lm3-ach-rooftop", name: "Rooftop showdown", tier: "silver", badge: "swords", when: { done: "lm3-floor-15f-rooftop-boss" } },
  { id: "lm3-ach-tower", name: "Ten floors cleared", tier: "silver", badge: "flag", when: { done: "lm3-tower-ten" } },

  // --- Bronze ---
  { id: "lm3-ach-first-gems", name: "Basement gem set", tier: "bronze", badge: "gem", when: { done: "lm3-goal-gems-b1" } },
  { id: "lm3-ach-gooigi", name: "Gooigi unlocked", tier: "bronze", badge: "key", when: { done: "lm3-floor-5f-briefcase" } },
] satisfies Achievement[];

export default achievements;
