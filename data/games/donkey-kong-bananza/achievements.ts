import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "dkb-ach-checklist-complete", name: "Checklist complete", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "dkb-ach-check-collection-complete", name: "Check collection complete", tier: "gold", why: "Finish all 54 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "check" }, count: "completed" }, atLeast: 54, ladder: "check" } },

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
