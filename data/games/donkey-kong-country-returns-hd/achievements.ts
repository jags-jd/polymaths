import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "dkcrhd-ach-complete", name: "DK Island completionist", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "dkcrhd-ach-shiny", name: "Every Shiny Gold Medal", tier: "gold", badge: "trophy", when: { done: "dkcrhd-goal-shiny" } },
  { id: "dkcrhd-ach-turbo", name: "Turbo champion", tier: "gold", badge: "flag", when: { done: "dkcrhd-goal-turbo" } },
  { id: "dkcrhd-ach-campaign", name: "200% campaign clear", tier: "gold", badge: "star", when: { done: "dkcrhd-goal-campaign" } },

  // --- Silver ---
  { id: "dkcrhd-ach-pieces", name: "Puzzle Piece collection", tier: "silver", badge: "gem", when: { done: "dkcrhd-goal-pieces" } },
  { id: "dkcrhd-ach-cloud", name: "Golden Temple cleared", tier: "silver", badge: "map", when: { done: "dkcrhd-stage-9-9-regular-campaign" } },

  // --- Bronze ---
  { id: "dkcrhd-ach-temple", name: "Jungle temple unlocked", tier: "bronze", badge: "key", when: { done: "dkcrhd-goal-jungle-temple" } },
  { id: "dkcrhd-ach-boss", name: "Mugly defeated", tier: "bronze", badge: "skull", when: { done: "dkcrhd-stage-1-b-regular-campaign" } },
] satisfies Achievement[];

export default achievements;
