import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).
 * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.
 * IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "zla-ach-checklist-complete", name: "Link's Awakening 100%", tier: "platinum", why: "Finish every objective in this checklist", badge: "crown", when: { complete: true } },

  // --- Gold ---
  { id: "zla-ach-hero-deathless", name: "Hero without a scratch", tier: "gold", why: "Finish Hero Mode with zero deaths", badge: "shield", when: { done: "zla-hero-deathless" } },
  { id: "zla-ach-all-seashells", name: "All 50 Secret Seashells", tier: "gold", badge: "gem", when: { count: { match: { entryKind: "seashells" }, count: "units" }, atLeast: 50, ladder: "seashells" } },
  { id: "zla-ach-all-heart-pieces", name: "All 32 Pieces of Heart", tier: "gold", badge: "heart", when: { count: { match: { entryKind: "heart-pieces" }, count: "units" }, atLeast: 32, ladder: "hearts" } },
  { id: "zla-ach-all-chamber-dungeons", name: "Dampé's master builder", tier: "gold", why: "Clear all 24 Chamber Dungeon challenges", badge: "key", when: { count: { match: { idSuffix: "-chamber-dungeon-clears" }, count: "units" }, atLeast: 24 } },
  { id: "zla-ach-hero-mode", name: "Hero Mode cleared", tier: "gold", badge: "swords", when: { done: "zla-hero-mode-clear" } },
  { id: "zla-ach-normal-deathless", name: "Deathless on Normal", tier: "gold", why: "Finish Normal Mode with zero deaths", badge: "flower", when: { done: "zla-normal-deathless" } },

  // --- Silver ---
  { id: "zla-ach-koholint-sword", name: "Koholint Sword", tier: "silver", why: "Trade 40 Secret Seashells at the Seashell Mansion", badge: "swords", when: { done: "zla-koholint-sword" } },
  { id: "zla-ach-all-figures", name: "Every figure on display", tier: "silver", badge: "trophy", when: { count: { match: { entryKind: "figure" }, count: "units" }, atLeast: 10 } },
  { id: "zla-ach-trading-complete", name: "Trading Sequence complete", tier: "silver", badge: "book", when: { done: "zla-trade-magnifying-lens" } },
  { id: "zla-ach-25-seashells", name: "25 Secret Seashells", tier: "silver", badge: "gem", when: { count: { match: { entryKind: "seashells" }, count: "units" }, atLeast: 25, ladder: "seashells" } },
  { id: "zla-ach-16-heart-pieces", name: "16 Pieces of Heart", tier: "silver", badge: "heart", when: { count: { match: { entryKind: "heart-pieces" }, count: "units" }, atLeast: 16, ladder: "hearts" } },
  { id: "zla-ach-eight-instruments", name: "Eight Instruments of the Sirens", tier: "silver", badge: "music", when: { count: { match: { icon: "star", entryKind: "dungeon" }, count: "completed" }, atLeast: 8 } },

  // --- Bronze ---
  { id: "zla-ach-color-dungeon", name: "Power of color", tier: "bronze", why: "Clear the Color Dungeon", badge: "star", when: { done: "zla-color-dungeon-clear" } },
  { id: "zla-ach-full-moon-cello", name: "Full Moon Cello", tier: "bronze", why: "The first instrument", badge: "music", when: { done: "zla-instrument-tail-cave" } },
  { id: "zla-ach-explore-trading-sequence", name: "Explore Trading Sequence", tier: "bronze", badge: "map", when: { reached: { section: "zla-trading-sequence" } } },
  { id: "zla-ach-explore-secret-seashells", name: "Explore Secret Seashells", tier: "bronze", badge: "map", when: { reached: { section: "zla-secret-seashells" } } },
  { id: "zla-ach-explore-pieces-of-heart", name: "Explore Pieces of Heart", tier: "bronze", badge: "map", when: { reached: { section: "zla-heart-pieces" } } },
  { id: "zla-ach-explore-color-dungeon", name: "Explore Color Dungeon", tier: "bronze", badge: "map", when: { reached: { section: "zla-color-dungeon" } } },
  { id: "zla-ach-explore-story-dungeons", name: "Explore Story Dungeons", tier: "bronze", badge: "map", when: { reached: { section: "zla-story-dungeons" } } },
] satisfies Achievement[];

export default achievements;
