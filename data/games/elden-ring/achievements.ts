import type { Achievement } from "@/lib/games/schema";

/**
 * Profile achievements for Elden Ring + Shadow of the Erdtree — reviewed by
 * Jan 2026-12-07 (docs/games/elden-ring.md, "Achievements"). Hardest first
 * within each tier, tiers from platinum down. IDs are permanent: never rename
 * or reuse.
 *
 * Ladders: "bosses" counts the base game's bosses (168) and "dlc-bosses" the
 * DLC's (51), each in its own section. "armor" (156) and "spirit-ashes" (84)
 * count base + DLC together.
 */
const achievements = [
  // --- Platinum ---
  { id: "er-ach-100-percent", name: "Elden Ring 100%", tier: "platinum", why: "Everything done", badge: "crown", when: { complete: true } },
  { id: "er-ach-platinum-trophy", name: "Platinum trophy", tier: "platinum", why: "The game's own platinum", badge: "trophy", when: { done: "er-milestone-platinum-trophy" } },

  // --- Gold ---
  {
    id: "er-ach-bosses-168",
    name: "All 168 base game bosses felled",
    tier: "gold",
    why: "Every base game boss",
    badge: "swords",
    when: { count: { match: { entryKind: "boss" }, section: "er-bosses" }, atLeast: 168, ladder: "bosses" },
  },
  {
    id: "er-ach-armor-sets-156",
    name: "All 156 armor sets",
    tier: "gold",
    why: "Every armor set",
    badge: "shield",
    when: { count: { match: { entryKind: "armor" } }, atLeast: 156, ladder: "armor" },
  },
  {
    id: "er-ach-questlines-48",
    name: "All 48 questlines",
    tier: "gold",
    why: "Every questline",
    badge: "book",
    when: { count: { match: { entryKind: "questline" } }, atLeast: 48 },
  },
  {
    id: "er-ach-endings-6",
    name: "All 6 endings",
    tier: "gold",
    why: "Every ending",
    badge: "credits",
    when: { count: { match: { entryKind: "ending" } }, atLeast: 6 },
  },
  {
    id: "er-ach-dlc-bosses-51",
    name: "All 51 Shadow of the Erdtree bosses felled",
    tier: "gold",
    why: "Every DLC boss",
    badge: "swords",
    when: { count: { match: { entryKind: "boss" }, section: "er-dlc-bosses" }, atLeast: 51, ladder: "dlc-bosses" },
  },
  {
    id: "er-ach-spirit-ashes-84",
    name: "All 84 spirit ashes",
    tier: "gold",
    why: "Every spirit ash",
    badge: "gem",
    when: { count: { match: { entryKind: "spirit-ash" } }, atLeast: 84, ladder: "spirit-ashes" },
  },
  {
    id: "er-ach-promised-consort-radahn",
    name: "Felled Promised Consort Radahn",
    tier: "gold",
    why: "Shadow of the Erdtree's final boss",
    badge: "skull",
    when: { done: "er-promised-consort-radahn" },
  },
  {
    id: "er-ach-malenia",
    name: "Felled Malenia, Blade of Miquella",
    tier: "gold",
    why: "Late-game boss",
    badge: "skull",
    when: { done: "er-malenia-blade-of-miquella" },
  },
  {
    id: "er-ach-legendary-30",
    name: "All 30 legendary items",
    tier: "gold",
    why: "Every legendary armament, spell, talisman and ash",
    badge: "trophy",
    when: { count: { match: { icon: "legendary" } }, atLeast: 30 },
  },
  {
    id: "er-ach-scadutree-fragments-50",
    name: "50 Scadutree Fragments",
    tier: "gold",
    why: "Scadutree Blessing maxed",
    badge: "seed",
    when: { done: "er-collect-scadutree-fragments" },
  },
  {
    id: "er-ach-golden-seeds-30",
    name: "30 Golden Seeds",
    tier: "gold",
    why: "Flasks fully upgraded",
    badge: "seed",
    when: { done: "er-collect-golden-seeds" },
  },

  // --- Silver ---
  {
    id: "er-ach-bosses-100",
    name: "100 bosses felled",
    tier: "silver",
    why: "Base game boss ladder",
    badge: "swords",
    when: { count: { match: { entryKind: "boss" }, section: "er-bosses" }, atLeast: 100, ladder: "bosses" },
  },
  {
    id: "er-ach-dlc-bosses-25",
    name: "25 Shadow of the Erdtree bosses felled",
    tier: "silver",
    why: "DLC boss ladder",
    badge: "swords",
    when: { count: { match: { entryKind: "boss" }, section: "er-dlc-bosses" }, atLeast: 25, ladder: "dlc-bosses" },
  },
  {
    id: "er-ach-placidusax",
    name: "Felled Dragonlord Placidusax",
    tier: "silver",
    why: "Hidden boss",
    badge: "skull",
    when: { done: "er-dragonlord-placidusax" },
  },
  {
    id: "er-ach-messmer",
    name: "Felled Messmer the Impaler",
    tier: "silver",
    why: "Shadow Keep's lord",
    badge: "skull",
    when: { done: "er-messmer-the-impaler" },
  },
  {
    id: "er-ach-bayle",
    name: "Felled Bayle the Dread",
    tier: "silver",
    why: "Optional DLC boss",
    badge: "skull",
    when: { done: "er-bayle-the-dread" },
  },
  {
    id: "er-ach-reached-enir-ilim",
    name: "Reached Enir-Ilim",
    tier: "silver",
    why: "The DLC's final area",
    badge: "map",
    when: { reached: { section: "er-dlc-bosses", group: "Enir-Ilim" } },
  },
  {
    id: "er-ach-reached-farum-azula",
    name: "Reached Crumbling Farum Azula",
    tier: "silver",
    why: "Late-game area",
    badge: "map",
    when: { reached: { section: "er-bosses", group: "Crumbling Farum Azula" } },
  },
  {
    id: "er-ach-reached-haligtree",
    name: "Reached Miquella's Haligtree",
    tier: "silver",
    why: "Hidden region",
    badge: "map",
    when: { reached: { section: "er-bosses", group: "Miquella's Haligtree / Elphael" } },
  },
  {
    id: "er-ach-elden-beast",
    name: "Felled Radagon of the Golden Order / Elden Beast",
    tier: "silver",
    why: "Story finished",
    badge: "credits",
    when: { done: "er-radagon-of-the-golden-order" },
  },
  {
    id: "er-ach-starscourge-radahn",
    name: "Felled Starscourge Radahn",
    tier: "silver",
    why: "Famous demigod fight",
    badge: "skull",
    when: { done: "er-starscourge-radahn" },
  },
  {
    id: "er-ach-armor-sets-50",
    name: "50 armor sets",
    tier: "silver",
    why: "Armor ladder",
    badge: "shield",
    when: { count: { match: { entryKind: "armor" } }, atLeast: 50, ladder: "armor" },
  },

  // --- Bronze ---
  {
    id: "er-ach-bosses-50",
    name: "50 bosses felled",
    tier: "bronze",
    why: "Base game boss ladder",
    badge: "swords",
    when: { count: { match: { entryKind: "boss" }, section: "er-bosses" }, atLeast: 50, ladder: "bosses" },
  },
  {
    id: "er-ach-spirit-ashes-40",
    name: "40 spirit ashes",
    tier: "bronze",
    why: "Spirit ash ladder",
    badge: "gem",
    when: { count: { match: { entryKind: "spirit-ash" } }, atLeast: 40, ladder: "spirit-ashes" },
  },
  {
    id: "er-ach-godrick",
    name: "Felled Godrick the Grafted",
    tier: "bronze",
    why: "The first shardbearer",
    badge: "skull",
    when: { done: "er-godrick-the-grafted" },
  },
  {
    id: "er-ach-margit",
    name: "Felled Margit, the Fell Omen",
    tier: "bronze",
    why: "The first wall",
    badge: "skull",
    when: { done: "er-margit-the-fell-omen" },
  },
] satisfies Achievement[];

export default achievements;
