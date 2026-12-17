import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "pk4-ach-rescue-corps-completionist", name: "Rescue Corps completionist", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "pk4-ach-every-treasure-recovered", name: "Every treasure recovered", tier: "gold", badge: "gem", when: { done: "pk4-goal-collection" } },
  { id: "pk4-ach-piklopedia-complete", name: "Piklopedia complete", tier: "gold", badge: "book", when: { done: "pk4-goal-piklopedia" } },
  { id: "pk4-ach-dolphin-restored", name: "Dolphin restored", tier: "gold", badge: "flag", when: { done: "pk4-goal-parts" } },

  // --- Silver ---
  { id: "pk4-ach-treasure-catalog-complete", name: "Treasure Catalog complete", tier: "silver", badge: "gem", when: { done: "pk4-goal-catalog" } },
  { id: "pk4-ach-night-patrol-complete", name: "Night patrol complete", tier: "silver", badge: "shield", when: { done: "pk4-goal-night" } },

  // --- Bronze ---
  { id: "pk4-ach-first-night-at-ancient-arches", name: "First night at Ancient Arches", tier: "bronze", badge: "star", when: { done: "pk4-night-expeditions-ancient-arches-defended" } },
  { id: "pk4-ach-first-cave-cleared", name: "First cave cleared", tier: "bronze", badge: "map", when: { done: "pk4-caves-burrow-of-beginnings-cleared" } },
] satisfies Achievement[];

export default achievements;
