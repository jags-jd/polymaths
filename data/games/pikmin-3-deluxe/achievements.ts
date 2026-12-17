import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "p3d-profile-expedition-complete", name: "Expedition complete", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "p3d-profile-ultra-spicy-clear", name: "Ultra-Spicy clear", tier: "gold", badge: "flag", when: { done: "p3d-badges-pikmin-master" } },
  { id: "p3d-profile-every-fruit-recovered", name: "Every fruit recovered", tier: "gold", badge: "seed", when: { done: "p3d-badges-fruit-ballad" } },
  { id: "p3d-profile-complete-exploration-archive", name: "Complete exploration archive", tier: "gold", badge: "book", when: { done: "p3d-badges-hocotatian-hound" } },

  // --- Silver ---
  { id: "p3d-profile-piklopedia-complete", name: "Piklopedia complete", tier: "silver", badge: "book", when: { done: "p3d-badges-xenobiologist" } },
  { id: "p3d-profile-all-bingo-battle-stages-played", name: "All Bingo Battle stages played", tier: "silver", badge: "map", when: { done: "p3d-badges-bingo-fiend" } },

  // --- Bronze ---
  { id: "p3d-profile-field-photographer", name: "Field photographer", tier: "bronze", badge: "star", when: { done: "p3d-badges-shutterbug" } },
  { id: "p3d-profile-first-expedition-day", name: "First expedition day", tier: "bronze", badge: "flag", when: { done: "p3d-badges-new-horizons" } },
] satisfies Achievement[];

export default achievements;
