import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "mp4-ach-checklist-complete", name: "Metroid Prime 4: Beyond 100%", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "mp4-ach-hard-mode", name: "Hard Mode cleared", tier: "gold", badge: "skull", when: { done: "mp4-goal-hard-mode-finish-hard-mode" } },
  { id: "mp4-ach-best-ending", name: "The full story", tier: "gold", why: "See the 100% ending", badge: "credits", when: { done: "mp4-goal-ending-view-100-item-ending" } },
  { id: "mp4-ach-all-shot-expansions", name: "All 45 Shot Expansions", tier: "gold", badge: "gem", when: { count: { match: { idSuffix: "-shot-expansion" }, count: "units" }, atLeast: 45, ladder: "shots" } },
  { id: "mp4-ach-all-missile-expansions", name: "All 48 Missile Expansions", tier: "gold", badge: "star", when: { count: { match: { idSuffix: "-missile-expansion" }, count: "units" }, atLeast: 48, ladder: "missiles" } },
  { id: "mp4-ach-all-energy-tanks", name: "All 14 Energy Tanks", tier: "gold", badge: "heart", when: { count: { match: { idSuffix: "-energy-tank" }, count: "units" }, atLeast: 14 } },

  // --- Silver ---
  { id: "mp4-ach-legacy", name: "Altar of Legacy", tier: "silver", why: "Fill the Green Energy meter", badge: "seed", when: { done: "mp4-equipment-legacy-suit-acquire" } },
  { id: "mp4-ach-all-power-bombs", name: "All 5 Power Bomb Expansions", tier: "silver", badge: "flag", when: { count: { match: { idSuffix: "-power-bomb-expansion" }, count: "units" }, atLeast: 5 } },
  { id: "mp4-ach-all-shrines", name: "Every shrine solved", tier: "silver", why: "Complete all six Sol Valley shrines", badge: "key", when: { count: { match: { entryKind: "shrine" }, count: "completed" }, atLeast: 6 } },
  { id: "mp4-ach-all-scout-bots", name: "All 6 Scout Bots", tier: "silver", badge: "map", when: { count: { match: { entryKind: "scout-bot" }, count: "units" }, atLeast: 6 } },
  { id: "mp4-ach-24-missiles", name: "24 Missile Expansions", tier: "silver", badge: "star", when: { count: { match: { idSuffix: "-missile-expansion" }, count: "units" }, atLeast: 24, ladder: "missiles" } },
  { id: "mp4-ach-story", name: "Escape from Viewros", tier: "silver", why: "Finish the story", badge: "swords", when: { done: "mp4-goal-story-defeat-final-boss" } },

  // --- Bronze ---
  { id: "mp4-ach-vi-o-la", name: "Vi-O-La rider", tier: "bronze", badge: "flag", when: { done: "mp4-equipment-vi-o-la-acquire" } },
  { id: "mp4-ach-explore-flare-pool", name: "Explore Flare Pool", tier: "bronze", badge: "map", when: { reached: { section: "mp4-flare-pool" } } },
  { id: "mp4-ach-explore-sol-valley", name: "Explore Sol Valley", tier: "bronze", badge: "map", when: { reached: { section: "mp4-sol-valley" } } },
  { id: "mp4-ach-explore-volt-forge", name: "Explore Volt Forge", tier: "bronze", badge: "map", when: { reached: { section: "mp4-volt-forge" } } },
  { id: "mp4-ach-explore-fury-green", name: "Explore Fury Green", tier: "bronze", badge: "map", when: { reached: { section: "mp4-fury-green" } } },
  { id: "mp4-ach-explore-uto-research-center", name: "Explore UTO Research Center", tier: "bronze", badge: "map", when: { reached: { section: "mp4-uto-research-center" } } },
] satisfies Achievement[];

export default achievements;
