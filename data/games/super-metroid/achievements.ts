import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "sm-ach-full-checklist", name: "Full checklist", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "sm-ach-100-item-collection", name: "100% item collection", tier: "gold", badge: "gem", when: { done: "sm-goal-pickup" } },
  { id: "sm-ach-all-three-endings", name: "All three endings", tier: "gold", badge: "credits", when: { done: "sm-goal-ending" } },
  { id: "sm-ach-every-boss-defeated", name: "Every boss defeated", tier: "gold", badge: "skull", when: { done: "sm-goal-boss" } },

  // --- Silver ---
  { id: "sm-ach-fastest-ending", name: "Fastest ending", tier: "silver", badge: "flag", when: { done: "sm-ending-samus-removes-her-power-suit" } },
  { id: "sm-ach-saved-the-animals", name: "Saved the animals", tier: "silver", badge: "heart", when: { done: "sm-rescue-free-the-etecoons-and-dachora" } },

  // --- Bronze ---
  { id: "sm-ach-kraid-defeated", name: "Kraid defeated", tier: "bronze", badge: "skull", when: { done: "sm-boss-kraid" } },
  { id: "sm-ach-escaped-ceres", name: "Escaped Ceres", tier: "bronze", badge: "flag", when: { done: "sm-story-escape-from-ceres" } },
] satisfies Achievement[];

export default achievements;
