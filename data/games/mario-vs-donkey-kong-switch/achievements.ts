import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "mvdk-ach-complete", name: "Mario vs. Donkey Kong 100%", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "mvdk-ach-medals", name: "Every target time beaten", tier: "gold", badge: "flag", when: { done: "mvdk-goal-medal" } },
  { id: "mvdk-ach-stars", name: "All 136 gold stars", tier: "gold", badge: "star", when: { done: "mvdk-goal-gold-star" } },
  { id: "mvdk-ach-gifts", name: "All 336 presents", tier: "gold", badge: "gem", when: { done: "mvdk-goal-presents" } },

  // --- Silver ---
  { id: "mvdk-ach-bosses", name: "All 18 boss encounters", tier: "silver", badge: "skull", when: { count: { match: { entryKind: "boss", idSuffix: "-clear" } }, atLeast: 18 } },
  { id: "mvdk-ach-rescues", name: "Every Mini-Mario home", tier: "silver", badge: "heart", when: { done: "mvdk-goal-rescued" } },
  { id: "mvdk-ach-bonus", name: "All 16 bonus chests", tier: "silver", badge: "key", when: { done: "mvdk-goal-chest" } },

  // --- Bronze ---
  { id: "mvdk-ach-story", name: "First finale cleared", tier: "bronze", badge: "credits", when: { done: "mvdk-finale-battle-clear" } },
  { id: "mvdk-ach-first", name: "Mario Toy Company boss defeated", tier: "bronze", badge: "flag", when: { done: "mvdk-world-1-dk-clear" } },
] satisfies Achievement[];

export default achievements;
