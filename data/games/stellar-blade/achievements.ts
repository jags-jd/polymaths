import type { Achievement } from "@/lib/games/schema";

/**
 * Stellar Blade profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Hand-picked, hardest first within each tier, tiers from platinum down.
 * Reviewed by Jan 2026-12-07: see docs/games/stellar-blade.md, "Achievements".
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "sb-ach-100-percent", name: "Stellar Blade 100%", tier: "platinum", why: "Everything, every suit, every ending", badge: "crown", when: { complete: true } },
  { id: "sb-ach-platinum-trophy", name: "Platinum trophy", tier: "platinum", why: "The trophy list, done", badge: "trophy", when: { done: "sb-platinum" } },

  // --- Gold ---
  { id: "sb-ach-all-suits", name: "Every Nano Suit", tier: "gold", why: "All 115, New Game+ included", badge: "suit", when: { count: { match: { entryKind: "suit" } }, atLeast: 115, ladder: "nano-suits" } },
  { id: "sb-ach-scarlet", name: "Scarlet defeated", tier: "gold", why: "Boss Challenge extra boss", badge: "skull", when: { done: "sb-extra-boss-scarlet" } },
  // Retired (Jan, 2026-12-15): Mann is no longer a gold achievement. Never reuse the ID.
  { id: "sb-ach-mann", name: "Mann defeated", tier: "gold", why: "Boss Challenge extra boss", badge: "skull", when: { done: "sb-extra-boss-mann" }, retired: true },
  { id: "sb-ach-all-bosses", name: "Every boss defeated", tier: "gold", why: "All 21, both final bosses", badge: "skull", when: { count: { match: { entryKind: "boss" } }, atLeast: 21 } },
  { id: "sb-ach-all-endings", name: "Every ending", tier: "gold", why: "All three endings seen", badge: "credits", when: { count: { match: { entryKind: "ending" }, section: "sb-endings" }, atLeast: 3, ladder: "endings" } },
  { id: "sb-ach-all-side-quests", name: "Every side quest", tier: "gold", why: "All 35, before they lock", badge: "flag", when: { done: "sb-side-all-side-quests" } },
  { id: "sb-ach-all-cans", name: "Can Collector", tier: "gold", why: "All 49 cans", badge: "coin", when: { done: "sb-collect-all-cans" } },
  { id: "sb-ach-new-game-plus", name: "New Game+ finished", tier: "gold", why: "The story, twice", badge: "star", when: { done: "sb-ngplus-complete" } },

  // --- Silver ---
  { id: "sb-ach-60-suits", name: "Own 60 Nano Suits", tier: "silver", why: "A wardrobe for every mission", badge: "suit", when: { count: { match: { entryKind: "suit" } }, atLeast: 60, ladder: "nano-suits" } },
  { id: "sb-ach-all-requests", name: "Every Bulletin Board request", tier: "silver", why: "All 30, before they lock", badge: "book", when: { done: "sb-side-all-bulletin-requests" } },
  { id: "sb-ach-all-fish", name: "Every fish caught", tier: "silver", why: "All 25, Dunkleosteus included", badge: "fish", when: { count: { match: { entryKind: "fish" } }, atLeast: 25 } },
  { id: "sb-ach-all-camps", name: "Meticulous Explorer", tier: "silver", why: "Every camp activated", badge: "map", when: { done: "sb-collect-all-camps" } },
  { id: "sb-ach-all-skills", name: "Every skill learned", tier: "silver", why: "The whole skill tree", badge: "star", when: { done: "sb-upgrade-all-skills" } },
  { id: "sb-ach-200-data-bank", name: "200 Data Bank entries", tier: "silver", why: "Memorysticks, documents and passcodes", badge: "book", when: { done: "sb-collect-200-data-bank" } },
  { id: "sb-ach-raven", name: "Raven defeated", tier: "silver", why: "Late-game boss", badge: "swords", when: { done: "sb-boss-raven" } },
  { id: "sb-ach-behemoth", name: "Behemoth defeated", tier: "silver", why: "Optional hard boss", badge: "swords", when: { done: "sb-boss-behemoth" } },
  { id: "sb-ach-story-complete", name: "Story complete", tier: "silver", why: "Credits rolled", badge: "credits", when: { count: { match: { entryKind: "ending" }, section: "sb-endings" }, atLeast: 1, ladder: "endings" } },

  // --- Bronze ---
  { id: "sb-ach-30-suits", name: "Own 30 Nano Suits", tier: "bronze", why: "Nano Suit Collector", badge: "suit", when: { count: { match: { entryKind: "suit" } }, atLeast: 30, ladder: "nano-suits" } },
  { id: "sb-ach-300-parries", name: "300 Perfect Parries", tier: "bronze", why: "Timing, 300 times over", badge: "shield", when: { done: "sb-combat-300-perfect-parries" } },
] satisfies Achievement[];

export default achievements;
