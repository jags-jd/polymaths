import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "mpr-ach-tallon-iv-completionist", name: "Tallon IV completionist", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "mpr-ach-complete-log-book", name: "Complete Log Book", tier: "gold", badge: "book", when: { done: "mpr-goal-scan" } },
  { id: "mpr-ach-all-items-acquired", name: "All items acquired", tier: "gold", badge: "gem", when: { done: "mpr-goal-pickup" } },
  { id: "mpr-ach-hard-mode-clear", name: "Hard Mode clear", tier: "gold", badge: "shield", when: { done: "mpr-difficulty-clears-hard" } },

  // --- Silver ---
  { id: "mpr-ach-every-boss-encounter", name: "Every boss encounter", tier: "silver", badge: "skull", when: { done: "mpr-goal-boss" } },
  { id: "mpr-ach-phendrana-guardian", name: "Phendrana guardian", tier: "silver", badge: "swords", when: { done: "mpr-bosses-and-minibosses-thardus" } },

  // --- Bronze ---
  { id: "mpr-ach-chozo-ruins-guardian", name: "Chozo Ruins guardian", tier: "bronze", badge: "flower", when: { done: "mpr-bosses-and-minibosses-flaahgra" } },
  { id: "mpr-ach-frigate-survivor", name: "Frigate survivor", tier: "bronze", badge: "flag", when: { done: "mpr-bosses-and-minibosses-parasite-queen" } },
] satisfies Achievement[];

export default achievements;
