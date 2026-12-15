import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "plza-ach-all", name: "Lumiose completionist", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "plza-ach-dex", name: "Lumiose Pokédex complete", tier: "gold", badge: "book", when: { done: "plza-goal-species" } },
  { id: "plza-ach-mega", name: "Mega Evolution collection", tier: "gold", badge: "gem", when: { done: "plza-goal-mega" } },
  { id: "plza-ach-research", name: "Research level 50", tier: "gold", badge: "star", when: { done: "plza-research-level" } },

  // --- Silver ---
  { id: "plza-ach-tm", name: "TM collection", tier: "silver", badge: "book", when: { done: "plza-goal-tm" } },
  { id: "plza-ach-screws", name: "All Colorful Screws", tier: "silver", badge: "suit", when: { done: "plza-research-screws" } },
  { id: "plza-ach-zones", name: "Every Wild Zone", tier: "silver", badge: "map", when: { done: "plza-goal-zone" } },

  // --- Bronze ---
  { id: "plza-ach-first", name: "First main mission", tier: "bronze", badge: "flag", when: { done: "plza-main-1" } },
] satisfies Achievement[];

export default achievements;
