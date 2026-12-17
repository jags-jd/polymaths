import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Golds re-picked 2026-12-17, hardest first. Not yet reviewed by Jan. Silver and bronze are hidden (SHOWN_TIERS).
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "dkb-ach-checklist-complete", name: "Checklist complete", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "dkb-ach-all-gem-missions", name: "Every Banandium Gem mission", tier: "gold", why: "All 777, on every layer", badge: "gem", when: { count: { match: { idSuffix: "-banandium-missions-track" }, count: "completed" }, atLeast: 17 } },
  { id: "dkb-ach-all-fossils", name: "Every fossil", tier: "gold", why: "All 696, on every layer", badge: "trophy", when: { count: { match: { idSuffix: "-fossils-track" }, count: "completed" }, atLeast: 29 } },
  { id: "dkb-ach-1000-bananas", name: "1,000 bananas", tier: "gold", why: "The counter at 1,000", badge: "crown", when: { done: "dkb-max-bananas" } },
  { id: "dkb-ach-emerald-rush-2000", name: "Emerald Rush legend", tier: "gold", why: "2,000 rating points", badge: "star", when: { done: "dkb-emerald-rush-bow-tie" } },
  { id: "dkb-ach-elder-rehearsals", name: "Every elder's rehearsal", tier: "gold", why: "Post-game challenge", badge: "music", when: { done: "dkb-postgame-elder-rehearsals" } },
  { id: "dkb-ach-banandiumtone-puzzles", name: "Every Banandiumtone puzzle", tier: "gold", why: "All 8 on DK Island", badge: "key", when: { done: "dkb-dk-island-banandiumtone-puzzles" } },
  // Retired 2026-12-17: the import's placeholder (every entry in the game, so the same as 100%). Never reuse the ID.
  { id: "dkb-ach-check-collection-complete", name: "Check collection complete", tier: "gold", why: "Finish all 54 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "check" }, count: "completed" }, atLeast: 54, ladder: "check" }, retired: true },

  // --- Silver ---
  { id: "dkb-ach-check-milestone", name: "Check milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "check" }, count: "completed" }, atLeast: 27, ladder: "check" } },

  // --- Bronze ---
  { id: "dkb-ach-explore-ingot-isle-cave-in", name: "Explore Ingot Isle Cave-In", tier: "bronze", badge: "map", when: { reached: { section: "dkb-ingot-isle-cave-in" } } },
  { id: "dkb-ach-explore-lagoon-layer", name: "Explore Lagoon Layer", tier: "bronze", badge: "map", when: { reached: { section: "dkb-lagoon-layer" } } },
  { id: "dkb-ach-explore-hilltop-layer", name: "Explore Hilltop Layer", tier: "bronze", badge: "map", when: { reached: { section: "dkb-hilltop-layer" } } },
  { id: "dkb-ach-explore-canyon-layer", name: "Explore Canyon Layer", tier: "bronze", badge: "map", when: { reached: { section: "dkb-canyon-layer" } } },
  { id: "dkb-ach-explore-the-divide", name: "Explore The Divide", tier: "bronze", badge: "map", when: { reached: { section: "dkb-the-divide" } } },
] satisfies Achievement[];

export default achievements;
