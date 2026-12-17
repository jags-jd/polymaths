import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "kfl-ach-forgotten-land-completionist", name: "Forgotten Land completionist", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "kfl-ach-every-target-time", name: "Every target time", tier: "gold", badge: "flag", when: { done: "kfl-goal-targets" } },
  { id: "kfl-ach-figure-collector", name: "Figure collector", tier: "gold", badge: "gem", when: { done: "kfl-goal-figures" } },
  { id: "kfl-ach-colosseum-champion", name: "Colosseum champion", tier: "gold", badge: "swords", when: { done: "kfl-goal-cups" } },

  // --- Silver ---
  { id: "kfl-ach-rare-stone-master", name: "Rare-Stone Master", tier: "silver", badge: "star", when: { done: "kfl-goal-roads" } },
  { id: "kfl-ach-weapons-shop-regular", name: "Weapons-Shop regular", tier: "silver", badge: "shield", when: { done: "kfl-goal-evolutions" } },
  { id: "kfl-ach-lab-discovera-cleared", name: "Lab Discovera cleared", tier: "silver", badge: "credits", when: { done: "kfl-lab-discovera-lab-discovera-cleared" } },

  // --- Bronze ---
  { id: "kfl-ach-the-brawl-at-the-mall-cleared", name: "The Brawl at the Mall cleared", tier: "bronze", badge: "flag", when: { done: "kfl-natural-plains-the-brawl-at-the-mall-cleared" } },
] satisfies Achievement[];

export default achievements;
