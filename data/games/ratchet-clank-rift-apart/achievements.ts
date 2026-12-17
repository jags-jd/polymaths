import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Golds re-picked 2026-12-17, hardest first. Not yet reviewed by Jan. Silver and bronze are hidden (SHOWN_TIERS).
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "rcra-ach-checklist-complete", name: "Checklist complete", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "rcra-ach-trophy-collection-complete", name: "Every trophy", tier: "gold", why: "All 47 trophies", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 47, ladder: "trophy" } },
  { id: "rcra-ach-challenge-mode", name: "Challenge Mode finished", tier: "gold", why: "The story, twice", badge: "credits", when: { done: "rcra-challenge-mode-complete-challenge-mode" } },
  { id: "rcra-ach-weapon-collection-complete", name: "Full arsenal", tier: "gold", why: "All 20 weapons, fully upgraded", badge: "swords", when: { count: { match: { entryKind: "weapon" }, count: "completed" }, atLeast: 60, ladder: "weapon" } },
  { id: "rcra-ach-battleplex", name: "Battleplex champion", tier: "gold", why: "All 14 arena challenges", badge: "shield", when: { count: { match: { entryKind: "arena" }, count: "completed" }, atLeast: 14 } },
  { id: "rcra-ach-gold-bolt-collection-complete", name: "Every Gold Bolt", tier: "gold", why: "All 25 Gold Bolts", badge: "coin", when: { count: { match: { entryKind: "gold-bolt" }, count: "completed" }, atLeast: 25, ladder: "gold-bolt" } },
  { id: "rcra-ach-all-armor", name: "Every armor piece", tier: "gold", why: "All 24 pieces", badge: "suit", when: { count: { match: { entryKind: "armor" }, count: "completed" }, atLeast: 24 } },
  { id: "rcra-ach-all-spybots", name: "Every Spybot", tier: "gold", why: "All 10 Spybots", badge: "key", when: { count: { match: { entryKind: "spybot" }, count: "completed" }, atLeast: 10 } },
  { id: "rcra-ach-zurpstone-collection-complete", name: "Every Zurpstone", tier: "gold", why: "All 60 on Sargasso", badge: "gem", when: { count: { match: { entryKind: "zurpstone" }, count: "completed" }, atLeast: 60, ladder: "zurpstone" } },
  { id: "rcra-ach-crystal-collection-complete", name: "Every Blizon Crystal", tier: "gold", why: "All 30 crystals", badge: "gem", when: { count: { match: { entryKind: "crystal" }, count: "completed" }, atLeast: 30, ladder: "crystal" } },

  // --- Silver ---
  { id: "rcra-ach-zurpstone-milestone", name: "Zurpstone milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "zurpstone" }, count: "completed" }, atLeast: 30, ladder: "zurpstone" } },
  { id: "rcra-ach-weapon-milestone", name: "Weapon milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "swords", when: { count: { match: { entryKind: "weapon" }, count: "completed" }, atLeast: 30, ladder: "weapon" } },
  { id: "rcra-ach-trophy-milestone", name: "Trophy milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "trophy", when: { count: { match: { entryKind: "trophy" }, count: "completed" }, atLeast: 23, ladder: "trophy" } },
  { id: "rcra-ach-crystal-milestone", name: "Crystal milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "crystal" }, count: "completed" }, atLeast: 15, ladder: "crystal" } },
  { id: "rcra-ach-gold-bolt-milestone", name: "Gold Bolt milestone", tier: "silver", why: "Finish half of the matching objectives", badge: "star", when: { count: { match: { entryKind: "gold-bolt" }, count: "completed" }, atLeast: 12, ladder: "gold-bolt" } },
] satisfies Achievement[];

export default achievements;
