import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "md-ach-metroid-dread-100", name: "Metroid Dread 100%", tier: "platinum", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "md-ach-dread-rush-cleared", name: "Dread Rush cleared", tier: "gold", badge: "skull", when: { done: "md-rush-modes-dread-rush" } },
  { id: "md-ach-dread-mode-cleared", name: "Dread Mode cleared", tier: "gold", badge: "shield", when: { done: "md-difficulty-clears-dread" } },
  { id: "md-ach-every-pickup-on-zdr", name: "Every pickup on ZDR", tier: "gold", badge: "gem", when: { done: "md-goal-zdr" } },
  { id: "md-ach-ending-gallery-complete", name: "Ending gallery complete", tier: "gold", badge: "credits", when: { done: "md-ending-rewards-zero-suit-samus" } },

  // --- Silver ---
  { id: "md-ach-boss-rush-cleared", name: "Boss Rush cleared", tier: "silver", badge: "swords", when: { done: "md-rush-modes-boss-rush" } },
  { id: "md-ach-artaria-fully-explored", name: "Artaria fully explored", tier: "silver", badge: "map", when: { done: "md-goal-artaria" } },

  // --- Bronze ---
  { id: "md-ach-corpius-defeated", name: "Corpius defeated", tier: "bronze", badge: "skull", when: { done: "md-bosses-and-chozo-soldiers-corpius" } },
] satisfies Achievement[];

export default achievements;
