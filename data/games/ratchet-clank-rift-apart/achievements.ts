import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "rcra-ach-checklist-complete", name: "Checklist complete", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "rcra-ach-zurpstone-collection-complete", name: "Zurpstone collection complete", tier: "gold", why: "Finish all 60 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "zurpstone" }, count: "completed" }, atLeast: 60, ladder: "zurpstone" } },
  { id: "rcra-ach-weapon-collection-complete", name: "Weapon collection complete", tier: "gold", why: "Finish all 60 matching checklist objectives", badge: "swords", when: { count: { match: { entryKind: "weapon" }, count: "completed" }, atLeast: 60, ladder: "weapon" } },
  { id: "rcra-ach-trophy-collection-complete", name: "Trophy collection complete", tier: "gold", why: "Finish all 47 matching checklist objectives", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 47, ladder: "trophy" } },
  { id: "rcra-ach-crystal-collection-complete", name: "Crystal collection complete", tier: "gold", why: "Finish all 30 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "crystal" }, count: "completed" }, atLeast: 30, ladder: "crystal" } },
  { id: "rcra-ach-gold-bolt-collection-complete", name: "Gold Bolt collection complete", tier: "gold", why: "Finish all 25 matching checklist objectives", badge: "star", when: { count: { match: { entryKind: "gold-bolt" }, count: "completed" }, atLeast: 25, ladder: "gold-bolt" } },

  // --- Silver ---
  { id: "rcra-ach-zurpstone-milestone", name: "Zurpstone milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "zurpstone" }, count: "completed" }, atLeast: 30, ladder: "zurpstone" } },
  { id: "rcra-ach-weapon-milestone", name: "Weapon milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "swords", when: { count: { match: { entryKind: "weapon" }, count: "completed" }, atLeast: 30, ladder: "weapon" } },
  { id: "rcra-ach-trophy-milestone", name: "Trophy milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 23, ladder: "trophy" } },
  { id: "rcra-ach-crystal-milestone", name: "Crystal milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "crystal" }, count: "completed" }, atLeast: 15, ladder: "crystal" } },
  { id: "rcra-ach-gold-bolt-milestone", name: "Gold Bolt milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "gold-bolt" }, count: "completed" }, atLeast: 12, ladder: "gold-bolt" } },
] satisfies Achievement[];

export default achievements;
