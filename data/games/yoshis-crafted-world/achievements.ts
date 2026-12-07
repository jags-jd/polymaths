import type { Achievement, AchievementCondition } from "@/lib/games/schema";

type CountSpec = Extract<AchievementCondition, { count: unknown }>["count"];

/**
 * Profile achievements for Yoshi's Crafted World — reviewed by Jan 2026-12-07
 * (docs/games/yoshis-crafted-world.md, "Achievements"). Hardest first within
 * each tier, tiers from platinum down. IDs are permanent.
 */

/** Every Smiley Flower, counted like the Sundream Stone goal (693). */
const SMILEY_FLOWERS: CountSpec = {
  match: [{ icon: "flower" }, { icon: "coins" }, { icon: "red-coin" }, { icon: "heart" }, { icon: "pup" }, { icon: "stopwatch" }, { icon: "craft" }, { icon: "score" }, { icon: "challenge" }],
  count: "units",
};

const COSTUMES: CountSpec = { match: { entryKind: "costume" } };
const CRAFTS: CountSpec = { match: { icon: "craft" } };

const achievements = [
  // Platinum
  { id: "ycw-ach-100-percent", name: "100% Yoshi's Crafted World", tier: "platinum", why: "Everything, everywhere", badge: "crown", when: { complete: true } },
  { id: "ycw-ach-every-achievement", name: "Every achievement", tier: "platinum", why: "Every Yoshi's Crafted World achievement", badge: "trophy", when: { all: true } },

  // Gold
  { id: "ycw-ach-every-smiley-flower", name: "Every Smiley Flower", tier: "gold", why: "All 693 flowers", badge: "flower", when: { count: SMILEY_FLOWERS, atLeast: 693, ladder: "smiley-flowers" } },
  { id: "ycw-ach-every-boss-challenge", name: "Every boss challenge", tier: "gold", why: "All 18 boss challenges", badge: "trophy", when: { count: { match: { icon: "challenge" }, count: "units" }, atLeast: 18 } },
  { id: "ycw-ach-every-costume", name: "Every costume", tier: "gold", why: "All 170 costumes", badge: "suit", when: { count: COSTUMES, atLeast: 170, ladder: "costumes" } },
  { id: "ycw-ach-every-craft", name: "Every craft request", tier: "gold", why: "All 121 crafts", badge: "star", when: { count: CRAFTS, atLeast: 121, ladder: "crafts" } },
  { id: "ycw-ach-every-red-coin-set", name: "Every Red Coin set", tier: "gold", why: "All 20 Red Coins in all 43 courses", badge: "coin", when: { count: { match: { icon: "red-coin" } }, atLeast: 43 } },
  { id: "ycw-ach-every-sprout", name: "Found every Sprout", tier: "gold", why: "Blockafeller costume", badge: "seed", when: { done: "ycw-goal-blockafeller-done" } },
  { id: "ycw-ach-beat-kamek", name: "Beat Kamek Kerfuffle", tier: "gold", why: "Secret post-game boss", badge: "skull", when: { done: "ycw-kamek-kerfuffle-cleared" } },
  { id: "ycw-ach-every-level", name: "Cleared every level", tier: "gold", why: "Kamek costume", badge: "flag", when: { done: "ycw-goal-kamek-done" } },

  // Silver
  { id: "ycw-ach-reached-hidden-hills", name: "Reached Hidden Hills", tier: "silver", why: "Secret post-game world", badge: "map", when: { reached: { section: "ycw-hidden-hills" } } },
  { id: "ycw-ach-every-poochy-pup-run", name: "Every Poochy Pup course", tier: "silver", why: "All pups, in time, in all 40 courses", badge: "trophy", when: { count: { match: [{ icon: "pup" }, { icon: "stopwatch" }] }, atLeast: 80 } },
  { id: "ycw-ach-100-costumes", name: "100 costumes", tier: "silver", why: "Big costume collection", badge: "suit", when: { count: COSTUMES, atLeast: 100, ladder: "costumes" } },
  { id: "ycw-ach-beat-bowser", name: "Beat The Great King Bowser", tier: "silver", why: "Story finished", badge: "credits", when: { done: "ycw-the-great-king-bowser-cleared" } },

  // Bronze
  { id: "ycw-ach-500-smiley-flowers", name: "500 Smiley Flowers", tier: "bronze", why: "Flower collector", badge: "flower", when: { count: SMILEY_FLOWERS, atLeast: 500, ladder: "smiley-flowers" } },
  { id: "ycw-ach-250-smiley-flowers", name: "250 Smiley Flowers", tier: "bronze", why: "Flower collector", badge: "flower", when: { count: SMILEY_FLOWERS, atLeast: 250, ladder: "smiley-flowers" } },
  { id: "ycw-ach-60-crafts", name: "60 craft requests", tier: "bronze", why: "Half the crafts", badge: "star", when: { count: CRAFTS, atLeast: 60, ladder: "crafts" } },
  { id: "ycw-ach-50-costumes", name: "50 costumes", tier: "bronze", why: "Costume collector", badge: "suit", when: { count: COSTUMES, atLeast: 50, ladder: "costumes" } },
] satisfies Achievement[];

export default achievements;
