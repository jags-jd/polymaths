import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements for Super Mario World — reviewed by Jan 2026-12-07
 * (docs/games/super-mario-world.md, "Achievements"). Hardest first within each
 * tier, tiers from platinum down. IDs are permanent: never rename or reuse.
 */
const achievements = [
  // --- Platinum ---
  { id: "smw-ach-100-percent", name: "Super Mario World 100%", tier: "platinum", why: "Everything done", badge: "crown", when: { complete: true } },
  { id: "smw-ach-every-achievement", name: "Every achievement", tier: "platinum", why: "Every Super Mario World achievement", badge: "trophy", when: { all: true } },

  // --- Gold ---
  {
    id: "smw-ach-dragon-coins-250",
    name: "All 250 Dragon Coins",
    tier: "gold",
    why: "Every Dragon Coin",
    badge: "coin",
    when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 250, ladder: "dragon-coins" },
  },
  {
    id: "smw-ach-exits-96",
    name: "All 96 exits",
    tier: "gold",
    why: "Every exit",
    badge: "exit",
    when: { count: { match: { idSuffix: "-exit" } }, atLeast: 96, ladder: "exits" },
  },
  {
    id: "smw-ach-special-zone-cleared",
    name: "Cleared the Special Zone",
    tier: "gold",
    why: "Secret world, every course",
    badge: "trophy",
    when: { count: { match: { idSuffix: "-exit" }, section: "smw-special-zone" }, atLeast: 8 },
  },
  {
    id: "smw-ach-secret-exits-24",
    name: "All 24 secret exits",
    tier: "gold",
    why: "Every secret exit",
    badge: "key",
    when: { count: { match: { icon: "key" } }, atLeast: 24 },
  },
  {
    id: "smw-ach-star-world-cleared",
    name: "Cleared Star World",
    tier: "gold",
    why: "All 10 Star World exits",
    badge: "star",
    when: { count: { match: { idSuffix: "-exit" }, section: "smw-star-world" }, atLeast: 10 },
  },
  {
    id: "smw-ach-moons-7",
    name: "All 7 3-Up Moons",
    tier: "gold",
    why: "Every hidden moon",
    badge: "gem",
    when: { count: { match: { icon: "moon" } }, atLeast: 7 },
  },
  {
    id: "smw-ach-bowser-both-doors",
    name: "Beat Bowser both ways",
    tier: "gold",
    why: "Front Door and Back Door",
    badge: "skull",
    when: { count: { match: { icon: "bowser-door" } }, atLeast: 2, ladder: "bowser" },
  },

  // --- Silver ---
  {
    id: "smw-ach-dragon-coins-200",
    name: "200 Dragon Coins",
    tier: "silver",
    why: "Dragon Coin hunter",
    badge: "coin",
    when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 200, ladder: "dragon-coins" },
  },
  {
    id: "smw-ach-reached-special-zone",
    name: "Reached the Special Zone",
    tier: "silver",
    why: "Secret world",
    badge: "map",
    when: { reached: { section: "smw-special-zone" } },
  },
  {
    id: "smw-ach-exits-75",
    name: "75 exits",
    tier: "silver",
    why: "Exit hunter",
    badge: "exit",
    when: { count: { match: { idSuffix: "-exit" } }, atLeast: 75, ladder: "exits" },
  },
  {
    id: "smw-ach-beat-bowser",
    name: "Beat Bowser",
    tier: "silver",
    why: "Story finished",
    badge: "credits",
    when: { count: { match: { icon: "bowser-door" } }, atLeast: 1, ladder: "bowser" },
  },
  {
    id: "smw-ach-koopalings-7",
    name: "All 7 Koopalings",
    tier: "silver",
    why: "Every castle",
    badge: "swords",
    when: { count: { match: { entryKind: "castle", idSuffix: "-exit" } }, atLeast: 7 },
  },

  // --- Bronze ---
  {
    id: "smw-ach-dragon-coins-100",
    name: "100 Dragon Coins",
    tier: "bronze",
    why: "Dragon Coin collector",
    badge: "coin",
    when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 100, ladder: "dragon-coins" },
  },
  {
    id: "smw-ach-exits-50",
    name: "50 exits",
    tier: "bronze",
    why: "Over half the exits",
    badge: "exit",
    when: { count: { match: { idSuffix: "-exit" } }, atLeast: 50, ladder: "exits" },
  },
  {
    id: "smw-ach-reznor-4",
    name: "All 4 Reznor fortresses",
    tier: "bronze",
    why: "Every fortress",
    badge: "shield",
    when: { count: { match: { entryKind: "fortress", idSuffix: "-exit" } }, atLeast: 4 },
  },
  {
    id: "smw-ach-reached-star-world",
    name: "Reached Star World",
    tier: "bronze",
    why: "Secret world",
    badge: "map",
    when: { reached: { section: "smw-star-world" } },
  },
  {
    id: "smw-ach-all-switches",
    name: "Pressed all four switches",
    tier: "bronze",
    why: "Every Switch Palace",
    badge: "flag",
    when: { done: "smw-goal-all-switches-done" },
  },
] satisfies Achievement[];

export default achievements;
