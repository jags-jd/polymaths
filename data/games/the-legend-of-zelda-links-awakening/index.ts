import type { Game } from "@/lib/games/schema";

import achievements from "./achievements";

/**
 * The Legend of Zelda: Link's Awakening (Nintendo Switch). Imported from JSON with /dev/import on 2026-12-15;
 * sources, counts, single-source items and open questions are in docs/games/the-legend-of-zelda-links-awakening.md.
 * IDs are permanent: never rename or reuse.
 */
const game = {
  slug: "the-legend-of-zelda-links-awakening",
  title: "The Legend of Zelda: Link's Awakening",
  idPrefix: "zla-",
  publisher: "Nintendo",
  platforms: ["Nintendo Switch"],
  theme: "default",
  sections: [
  {
    id: "zla-story-dungeons", title: "Story Dungeons", label: "Main Adventure", layout: "rows",
    entries: [
      { id: "zla-tail-cave", name: "Tail Cave", kind: "dungeon", trackables: [{ id: "zla-tail-cave-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-tail-cave-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-tail-cave", kind: "check", label: "Full Moon Cello", icon: "star" }] },
      { id: "zla-bottle-grotto", name: "Bottle Grotto", kind: "dungeon", trackables: [{ id: "zla-bottle-grotto-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-bottle-grotto-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-bottle-grotto", kind: "check", label: "Conch Horn", icon: "star" }] },
      { id: "zla-key-cavern", name: "Key Cavern", kind: "dungeon", trackables: [{ id: "zla-key-cavern-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-key-cavern-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-key-cavern", kind: "check", label: "Sea Lily's Bell", icon: "star" }] },
      { id: "zla-anglers-tunnel", name: "Angler's Tunnel", kind: "dungeon", trackables: [{ id: "zla-anglers-tunnel-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-anglers-tunnel-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-anglers-tunnel", kind: "check", label: "Surf Harp", icon: "star" }] },
      { id: "zla-catfishs-maw", name: "Catfish's Maw", kind: "dungeon", trackables: [{ id: "zla-catfishs-maw-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-catfishs-maw-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-catfishs-maw", kind: "check", label: "Wind Marimba", icon: "star" }] },
      { id: "zla-face-shrine", name: "Face Shrine", kind: "dungeon", trackables: [{ id: "zla-face-shrine-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-face-shrine-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-face-shrine", kind: "check", label: "Coral Triangle", icon: "star" }] },
      { id: "zla-eagles-tower", name: "Eagle's Tower", kind: "dungeon", trackables: [{ id: "zla-eagles-tower-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-eagles-tower-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-eagles-tower", kind: "check", label: "Organ of Evening Calm", icon: "star" }] },
      { id: "zla-turtle-rock", name: "Turtle Rock", kind: "dungeon", spoiler: true, trackables: [{ id: "zla-turtle-rock-clear", kind: "check", label: "Clear dungeon", icon: "tick" }, { id: "zla-turtle-rock-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-instrument-turtle-rock", kind: "check", label: "Thunder Drum", icon: "star" }] },
      { id: "zla-wind-fishs-egg", name: "Wind Fish's Egg", kind: "dungeon", spoiler: true, trackables: [{ id: "zla-wind-fishs-egg-clear", kind: "check", label: "Complete final dungeon", icon: "tick" }, { id: "zla-shadow-nightmare", kind: "check", label: "Defeat the Shadow Nightmares", icon: "boss" }] },
    ],
  },
  {
    id: "zla-color-dungeon", title: "Color Dungeon", label: "Optional Dungeon", layout: "cards",
    entries: [
      { id: "zla-color-dungeon-challenge", name: "Color Dungeon", kind: "dungeon", note: "Hidden under the Cemetery. A book in the Mabe Village Library gives the order for pushing the gravestones.", trackables: [{ id: "zla-color-dungeon-clear", kind: "check", label: "Clear Color Dungeon", icon: "tick" }, { id: "zla-color-dungeon-stone-beak", kind: "check", label: "Stone Beak", icon: "tick" }, { id: "zla-hardhit-beetle", kind: "check", label: "Defeat Hardhit Beetle", icon: "boss" }, { id: "zla-color-dungeon-mail", kind: "check", label: "Obtain Red Mail or Blue Mail", icon: "armor" }] },
    ],
  },
  {
    id: "zla-exploration", title: "Island Exploration", label: "Koholint Island", layout: "cards",
    entries: [
      { id: "zla-warp-points", name: "Warp Points", kind: "warp-point", trackables: [{ id: "zla-warp-points-unlocked", kind: "pips", label: "Warp Points", icon: "map", count: 10 }] },
      { id: "zla-great-fairy-fountains", name: "Great Fairy Fountains", kind: "fairy-fountain", trackables: [{ id: "zla-fairy-fountains-discovered", kind: "pips", label: "Great Fairy Fountains", icon: "heart", count: 4 }] },
      { id: "zla-kanalet-golden-leaves", name: "Kanalet Castle", kind: "side-quest", note: "Richard's five leaves open the way to the Slime Key.", trackables: [{ id: "zla-golden-leaves-collected", kind: "pips", label: "Golden Leaves", icon: "star", count: 5 }] },
    ],
  },
  {
    id: "zla-heart-pieces", title: "Pieces of Heart", label: "32 Pieces", layout: "cards",
    entries: [
      { id: "zla-mabe-village-hearts", name: "Mabe Village", kind: "heart-pieces", note: "Includes the well, two Trendy Game prizes, two fishing prizes and one Town Tool Shop purchase.", trackables: [{ id: "zla-mabe-village-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 6 }] },
      { id: "zla-koholint-prairie-hearts", name: "Koholint Prairie", kind: "heart-pieces", trackables: [{ id: "zla-koholint-prairie-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 2 }] },
      { id: "zla-tabahl-wasteland-hearts", name: "Tabahl Wasteland", kind: "heart-pieces", trackables: [{ id: "zla-tabahl-wasteland-heart-pieces", kind: "check", label: "Piece of Heart", icon: "heart" }] },
      { id: "zla-mysterious-forest-hearts", name: "Mysterious Forest", kind: "heart-pieces", trackables: [{ id: "zla-mysterious-forest-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 2 }] },
      { id: "zla-ukuku-prairie-hearts", name: "Ukuku Prairie", kind: "heart-pieces", trackables: [{ id: "zla-ukuku-prairie-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 3 }] },
      { id: "zla-seashell-mansion-hearts", name: "Seashell Mansion", kind: "heart-pieces", note: "The first Seashell Mansion reward.", trackables: [{ id: "zla-seashell-reward-heart", kind: "check", label: "5 Seashells: Piece of Heart", icon: "heart" }] },
      { id: "zla-tal-tal-mountain-hearts", name: "Tal Tal Mountain Range", kind: "heart-pieces", trackables: [{ id: "zla-tal-tal-mountain-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 3 }] },
      { id: "zla-pothole-field-hearts", name: "Pothole Field", kind: "heart-pieces", trackables: [{ id: "zla-pothole-field-heart-pieces", kind: "check", label: "Piece of Heart", icon: "heart" }] },
      { id: "zla-animal-village-hearts", name: "Animal Village", kind: "heart-pieces", trackables: [{ id: "zla-animal-village-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 2 }] },
      { id: "zla-yarna-desert-hearts", name: "Yarna Desert", kind: "heart-pieces", trackables: [{ id: "zla-yarna-desert-heart-pieces", kind: "check", label: "Piece of Heart", icon: "heart" }] },
      { id: "zla-dampes-shack-hearts", name: "Dampé's Shack", kind: "heart-pieces", note: "Rewards for Chamber Dungeon challenges.", trackables: [{ id: "zla-dampes-shack-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 2 }] },
      { id: "zla-tal-tal-heights-hearts", name: "Tal Tal Heights", kind: "heart-pieces", trackables: [{ id: "zla-tal-tal-heights-heart-piece", kind: "check", label: "Piece of Heart", icon: "heart" }] },
      { id: "zla-kanalet-castle-hearts", name: "Kanalet Castle", kind: "heart-pieces", note: "Underwater in the castle moat.", trackables: [{ id: "zla-kanalet-castle-heart-piece", kind: "check", label: "Piece of Heart", icon: "heart" }] },
      { id: "zla-marthas-bay-hearts", name: "Martha's Bay", kind: "heart-pieces", trackables: [{ id: "zla-marthas-bay-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 2 }] },
      { id: "zla-rapids-ride-hearts", name: "Rapids Ride Area", kind: "heart-pieces", note: "One is the prize for a fast Rapids Race.", trackables: [{ id: "zla-rapids-ride-heart-pieces", kind: "pips", label: "Pieces of Heart", icon: "heart", count: 3 }] },
      { id: "zla-turtle-rock-hearts", name: "Turtle Rock", kind: "heart-pieces", spoiler: true, trackables: [{ id: "zla-turtle-rock-heart-piece", kind: "check", label: "Piece of Heart", icon: "heart" }] },
    ],
  },
  {
    id: "zla-secret-seashells", title: "Secret Seashells", label: "50 Seashells", layout: "cards",
    entries: [
      { id: "zla-seashells-01-10", name: "Seashells #1–10", kind: "seashells", note: "Numbered as in the Zelda Dungeon Secret Seashell guide.", trackables: [{ id: "zla-seashells-01-10-found", kind: "pips", label: "Secret Seashells", icon: "coins", count: 10 }] },
      { id: "zla-seashells-11-20", name: "Seashells #11–20", kind: "seashells", note: "Numbered as in the Zelda Dungeon Secret Seashell guide.", trackables: [{ id: "zla-seashells-11-20-found", kind: "pips", label: "Secret Seashells", icon: "coins", count: 10 }] },
      { id: "zla-seashells-21-30", name: "Seashells #21–30", kind: "seashells", note: "Numbered as in the Zelda Dungeon Secret Seashell guide.", trackables: [{ id: "zla-seashells-21-30-found", kind: "pips", label: "Secret Seashells", icon: "coins", count: 10 }] },
      { id: "zla-seashells-31-40", name: "Seashells #31–40", kind: "seashells", note: "Numbered as in the Zelda Dungeon Secret Seashell guide.", trackables: [{ id: "zla-seashells-31-40-found", kind: "pips", label: "Secret Seashells", icon: "coins", count: 10 }] },
      { id: "zla-seashells-41-50", name: "Seashells #41–50", kind: "seashells", note: "Numbered as in the Zelda Dungeon Secret Seashell guide.", spoiler: true, trackables: [{ id: "zla-seashells-41-50-found", kind: "pips", label: "Secret Seashells", icon: "coins", count: 10 }] },
    ],
  },
  {
    id: "zla-seashell-mansion", title: "Seashell Mansion", label: "Seashell rewards", layout: "rows",
    entries: [
      { id: "zla-seashell-mansion-rewards", name: "Seashell Mansion", kind: "reward", note: "The 5-Seashell reward is tracked under Pieces of Heart.", trackables: [{ id: "zla-seashell-sensor", kind: "check", label: "15 Seashells: Seashell Sensor", icon: "star" }, { id: "zla-seashell-reward-chamber-stone", kind: "check", label: "30 Seashells: Chamber Stone", icon: "tick" }, { id: "zla-koholint-sword", kind: "check", label: "40 Seashells: Koholint Sword", icon: "weapon" }, { id: "zla-seashell-reward-final", kind: "check", label: "50 Seashells: 300 Rupees and a Chamber Stone", icon: "star" }] },
    ],
  },
  {
    id: "zla-trading-sequence", title: "Trading Sequence", label: "14 Items", layout: "rows",
    entries: [
      { id: "zla-trading-items", name: "Island Trading Quest", kind: "trade-quest", trackables: [{ id: "zla-trade-yoshi-doll", kind: "check", label: "Yoshi Doll", icon: "tick" }, { id: "zla-trade-ribbon", kind: "check", label: "Ribbon", icon: "tick" }, { id: "zla-trade-dog-food", kind: "check", label: "Dog Food", icon: "tick" }, { id: "zla-trade-bananas", kind: "check", label: "Bananas", icon: "tick" }, { id: "zla-trade-stick", kind: "check", label: "Stick", icon: "tick" }, { id: "zla-trade-honeycomb", kind: "check", label: "Honeycomb", icon: "tick" }, { id: "zla-trade-pineapple", kind: "check", label: "Pineapple", icon: "tick" }, { id: "zla-trade-hibiscus", kind: "check", label: "Hibiscus", icon: "tick" }, { id: "zla-trade-goats-letter", kind: "check", label: "Letter", icon: "tick" }, { id: "zla-trade-broom", kind: "check", label: "Broom", icon: "tick" }, { id: "zla-trade-fishing-hook", kind: "check", label: "Fishing Hook", icon: "tick" }, { id: "zla-trade-mermaids-necklace", kind: "check", label: "Mermaid's Necklace", icon: "tick" }, { id: "zla-trade-mermaids-scale", kind: "check", label: "Mermaid's Scale", icon: "tick" }, { id: "zla-trade-magnifying-lens", kind: "check", label: "Magnifying Lens", icon: "tick" }] },
    ],
  },
  {
    id: "zla-figurines", title: "Trendy Game Figurines", label: "10 Figures", layout: "gallery",
    entries: [
      { id: "zla-figurine-collection", name: "Nintendo Figurines", kind: "figure", note: "A new figure joins the Trendy Game prizes after the Yoshi Doll and after each main dungeon.", trackables: [{ id: "zla-figure-ciaociao", kind: "check", label: "CiaoCiao", icon: "star" }, { id: "zla-figure-goomba", kind: "check", label: "Goomba", icon: "star" }, { id: "zla-figure-spiny", kind: "check", label: "Spiny", icon: "star" }, { id: "zla-figure-boo", kind: "check", label: "Boo", icon: "star" }, { id: "zla-figure-cheep-cheep", kind: "check", label: "Cheep Cheep", icon: "star" }, { id: "zla-figure-blooper", kind: "check", label: "Blooper", icon: "star" }, { id: "zla-figure-shy-guy", kind: "check", label: "Shy Guy", icon: "star" }, { id: "zla-figure-piranha-plant", kind: "check", label: "Piranha Plant", icon: "star" }, { id: "zla-figure-pokey", kind: "check", label: "Pokey", icon: "star" }] },
      { id: "zla-postgame-bowwow-figurine", name: "BowWow Figurine", kind: "figure", spoiler: true, trackables: [{ id: "zla-figure-bowwow", kind: "check", label: "BowWow", icon: "star" }] },
    ],
  },
  {
    id: "zla-equipment", title: "Equipment & Upgrades", label: "Permanent Upgrades", layout: "gallery",
    entries: [
      { id: "zla-fairy-bottles", name: "Fairy Bottles", kind: "equipment", trackables: [{ id: "zla-fairy-bottles-collected", kind: "pips", label: "Fairy Bottles", icon: "heart", count: 3 }] },
      { id: "zla-capacity-upgrades", name: "Inventory Capacity", kind: "upgrade", note: "One upgrade from each of the three Mad Batter altars.", trackables: [{ id: "zla-powder-upgrade", kind: "check", label: "Magic Powder capacity: 40", icon: "upgrade" }, { id: "zla-bomb-upgrade", kind: "check", label: "Bomb capacity: 60", icon: "upgrade" }, { id: "zla-arrow-upgrade", kind: "check", label: "Arrow capacity: 60", icon: "upgrade" }] },
      { id: "zla-ocarina-songs", name: "Ocarina Songs", kind: "song", trackables: [{ id: "zla-ballad-wind-fish", kind: "check", label: "Ballad of the Wind Fish", icon: "star" }, { id: "zla-manbos-mambo", kind: "check", label: "Manbo's Mambo", icon: "star" }, { id: "zla-frogs-song-soul", kind: "check", label: "Frog's Song of Soul", icon: "star" }] },
      { id: "zla-fishing-lures", name: "Fishing Lures", kind: "equipment", trackables: [{ id: "zla-lightweight-lure", kind: "check", label: "Lightweight Lure", icon: "fish" }, { id: "zla-middleweight-lure", kind: "check", label: "Middleweight Lure", icon: "fish" }, { id: "zla-heavyweight-lure", kind: "check", label: "Heavyweight Lure", icon: "fish" }] },
      { id: "zla-boomerang-trade", name: "Boomerang Exchange", kind: "equipment", note: "A hidden Goriya on Toronbo Shores swaps an item for the Boomerang; the buy-back costs 300 Rupees.", spoiler: true, trackables: [{ id: "zla-obtain-boomerang", kind: "check", label: "Obtain Boomerang", icon: "weapon" }, { id: "zla-recover-traded-item", kind: "check", label: "Buy back the traded item", icon: "tick" }] },
    ],
  },
  {
    id: "zla-chamber-dungeons", title: "Chamber Dungeons", label: "Dampé's Shack", layout: "cards",
    entries: [
      { id: "zla-chamber-dungeon-challenges", name: "Chamber Dungeon Challenges", kind: "chamber-dungeon", note: "Four challenges each at levels 1 to 3, twelve at level 4.", trackables: [{ id: "zla-chamber-dungeon-clears", kind: "pips", label: "Chamber Dungeons Cleared", icon: "tick", count: 24 }] },
      { id: "zla-chamber-stones", name: "Chamber Stones", kind: "chamber-dungeon", trackables: [{ id: "zla-chamber-stones-collected", kind: "pips", label: "Chamber Stones", icon: "tick", count: 14 }] },
      { id: "zla-chamber-effects", name: "Chamber +Effects", kind: "chamber-dungeon", trackables: [{ id: "zla-effect-bombs", kind: "check", label: "+Bombs Effect", icon: "star" }, { id: "zla-effect-hearts", kind: "check", label: "+Hearts Effect", icon: "heart" }, { id: "zla-effect-monsters", kind: "check", label: "+Monsters Effect", icon: "boss" }, { id: "zla-effect-wallmasters", kind: "check", label: "+Wallmasters Effect", icon: "boss" }, { id: "zla-effect-rupees", kind: "check", label: "+Rupees Effect", icon: "coins" }] },
    ],
  },
  {
    id: "zla-amiibo", title: "amiibo Extras", label: "Optional amiibo Content", layout: "gallery",
    entries: [
      { id: "zla-amiibo-chambers", name: "amiibo Chambers", kind: "amiibo", note: "Tap five different Legend of Zelda amiibo at Dampé's Shack.", trackables: [{ id: "zla-amiibo-great-fairy", kind: "check", label: "Great Fairy Chamber", icon: "star" }, { id: "zla-amiibo-moblin-chief", kind: "check", label: "Moblin Chief Chamber", icon: "star" }, { id: "zla-amiibo-ball-and-chain-trooper", kind: "check", label: "Ball and Chain Trooper Chamber", icon: "star" }, { id: "zla-amiibo-winged-item", kind: "check", label: "Winged Item Chamber", icon: "star" }, { id: "zla-amiibo-armos-knight", kind: "check", label: "Armos Knight Chamber", icon: "star" }] },
      { id: "zla-shadow-link-effect", name: "Shadow Link Effect", kind: "amiibo", note: "Needs the Link (Link's Awakening) amiibo.", trackables: [{ id: "zla-amiibo-shadow-link", kind: "check", label: "+Shadow Link Effect", icon: "boss" }] },
    ],
  },
  ],
  goals: [
    { id: "zla-goal-normal-clear", name: "Complete Normal Mode", kind: "goal", spoiler: true, trackables: [{ id: "zla-normal-mode-clear", kind: "check", label: "Finish Normal Mode", icon: "ending" }] },
    { id: "zla-goal-hero-clear", name: "Complete Hero Mode", kind: "goal", spoiler: true, trackables: [{ id: "zla-hero-mode-clear", kind: "check", label: "Finish Hero Mode", icon: "hard" }] },
    { id: "zla-goal-no-death", name: "Deathless Endings", kind: "goal", note: "Finishing without a single death shows the secret ending.", spoiler: true, trackables: [{ id: "zla-normal-deathless", kind: "check", label: "Normal Mode: zero deaths", icon: "ending" }, { id: "zla-hero-deathless", kind: "check", label: "Hero Mode: zero deaths", icon: "ending" }] },
    { id: "zla-goal-full-health", name: "Maximum Health", kind: "goal", note: "8 Heart Containers from main dungeons, 1 from Dampé and 8 from Pieces of Heart.", trackables: [{ id: "zla-twenty-hearts", kind: "check", label: "Reach 20 hearts", icon: "heart" }] },
    { id: "zla-goal-food", name: "Food Discovery", kind: "goal", trackables: [{ id: "zla-eat-red-apple", kind: "check", label: "Eat an Apple", icon: "tick" }, { id: "zla-eat-green-apple", kind: "check", label: "Eat a Green Apple", icon: "tick" }] },
  ],
  stats: [
    { label: "Instruments", match: { icon: "star", entryKind: "dungeon" }, count: "completed" },
    { label: "Dungeons cleared", match: { entryKind: "dungeon", idSuffix: "-clear" }, count: "completed" },
    { label: "Pieces of Heart", match: { entryKind: "heart-pieces" }, count: "units" },
    { label: "Secret Seashells", match: { entryKind: "seashells" }, count: "units" },
    { label: "Figures", match: { entryKind: "figure" }, count: "units" },
  ],
  achievements,
} satisfies Game;

export default game;
