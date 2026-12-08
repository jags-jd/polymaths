import type { Game } from "@/lib/games/schema";

import achievements from "./achievements";

/**
 * Donkey Kong Bananza (Nintendo Switch 2). Imported from JSON with /dev/import on 2026-12-08;
 * sources, counts, single-source items and open questions are in docs/games/donkey-kong-bananza.md.
 * IDs are permanent: never rename or reuse.
 */
const game = {
  slug: "donkey-kong-bananza",
  title: "Donkey Kong Bananza",
  idPrefix: "dkb-",
  publisher: "Nintendo",
  platforms: ["Nintendo Switch 2"],
  theme: "nintendo",
  sections: [
  {
    id: "dkb-ingot-isle-cave-in", title: "Ingot Isle Cave-In", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-ingot-isle-cave-in-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-ingot-isle-cave-in-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 36 }] },
    ],
  },
  {
    id: "dkb-lagoon-layer", title: "Lagoon Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-lagoon-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-lagoon-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 56 }] },
      { id: "dkb-lagoon-layer-ammonite-fossils", name: "Ammonite fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-lagoon-layer-ammonite-fossils-track", kind: "meter", label: "Ammonite fossils", icon: "star", max: 61 }] },
      { id: "dkb-lagoon-layer-anomalocaris-fossils", name: "Anomalocaris fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-lagoon-layer-anomalocaris-fossils-track", kind: "pips", label: "Anomalocaris fossils", icon: "star", count: 10 }] },
      { id: "dkb-lagoon-layer-whale-fossils", name: "Whale fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-lagoon-layer-whale-fossils-track", kind: "check", label: "Whale fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-hilltop-layer", title: "Hilltop Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-hilltop-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-hilltop-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 38 }] },
      { id: "dkb-hilltop-layer-ammonite-alt-color-fossils", name: "Ammonite (alt color) fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-hilltop-layer-ammonite-alt-color-fossils-track", kind: "pips", label: "Ammonite (alt color) fossils", icon: "star", count: 30 }] },
    ],
  },
  {
    id: "dkb-canyon-layer", title: "Canyon Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-canyon-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-canyon-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 80 }] },
      { id: "dkb-canyon-layer-leaf-fossils", name: "Leaf fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-canyon-layer-leaf-fossils-track", kind: "meter", label: "Leaf fossils", icon: "star", max: 61 }] },
      { id: "dkb-canyon-layer-trilobite-fossils", name: "Trilobite fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-canyon-layer-trilobite-fossils-track", kind: "pips", label: "Trilobite fossils", icon: "star", count: 10 }] },
      { id: "dkb-canyon-layer-triceratops-fossils", name: "Triceratops fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-canyon-layer-triceratops-fossils-track", kind: "check", label: "Triceratops fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-the-divide", title: "The Divide", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-the-divide-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-the-divide-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 10 }] },
    ],
  },
  {
    id: "dkb-freezer-layer", title: "Freezer Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-freezer-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-freezer-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 87 }] },
      { id: "dkb-freezer-layer-sea-lily-fossils", name: "Sea Lily fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-freezer-layer-sea-lily-fossils-track", kind: "meter", label: "Sea Lily fossils", icon: "star", max: 61 }] },
      { id: "dkb-freezer-layer-preserved-bug-fossils", name: "Preserved Bug fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-freezer-layer-preserved-bug-fossils-track", kind: "pips", label: "Preserved Bug fossils", icon: "star", count: 10 }] },
      { id: "dkb-freezer-layer-t-rex-fossils", name: "T. Rex fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-freezer-layer-t-rex-fossils-track", kind: "check", label: "T. Rex fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-forest-layer", title: "Forest Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-forest-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-forest-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 83 }] },
      { id: "dkb-forest-layer-beaver-fossils", name: "Beaver fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-forest-layer-beaver-fossils-track", kind: "meter", label: "Beaver fossils", icon: "star", max: 61 }] },
      { id: "dkb-forest-layer-pig-fossils", name: "Pig fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-forest-layer-pig-fossils-track", kind: "pips", label: "Pig fossils", icon: "star", count: 10 }] },
      { id: "dkb-forest-layer-spider-fossils", name: "Spider fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-forest-layer-spider-fossils-track", kind: "check", label: "Spider fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-the-junction", title: "The Junction", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-the-junction-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-the-junction-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 15 }] },
    ],
  },
  {
    id: "dkb-resort-layer", title: "Resort Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-resort-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-resort-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 42 }] },
      { id: "dkb-resort-layer-leaf-alt-color-fossils", name: "Leaf (alt color) fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-resort-layer-leaf-alt-color-fossils-track", kind: "pips", label: "Leaf (alt color) fossils", icon: "star", count: 30 }] },
    ],
  },
  {
    id: "dkb-tempest-layer", title: "Tempest Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-tempest-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-tempest-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 70 }] },
      { id: "dkb-tempest-layer-frog-fossils", name: "Frog fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-tempest-layer-frog-fossils-track", kind: "meter", label: "Frog fossils", icon: "star", max: 61 }] },
      { id: "dkb-tempest-layer-anglerfish-fossils", name: "Anglerfish fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-tempest-layer-anglerfish-fossils-track", kind: "pips", label: "Anglerfish fossils", icon: "star", count: 10 }] },
      { id: "dkb-tempest-layer-swordfish-fossils", name: "Swordfish fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-tempest-layer-swordfish-fossils-track", kind: "check", label: "Swordfish fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-landfill-layer", title: "Landfill Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-landfill-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-landfill-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 27 }] },
      { id: "dkb-landfill-layer-sea-lily-alt-color-fossils", name: "Sea Lily (alt color) fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-landfill-layer-sea-lily-alt-color-fossils-track", kind: "pips", label: "Sea Lily (alt color) fossils", icon: "star", count: 30 }] },
    ],
  },
  {
    id: "dkb-racing-layer", title: "Racing Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-racing-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-racing-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 10 }] },
    ],
  },
  {
    id: "dkb-radiance-layer", title: "Radiance Layer", label: "Base Game", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-radiance-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: false, trackables: [{ id: "dkb-radiance-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 76 }] },
      { id: "dkb-radiance-layer-banana-bird-fossils", name: "Banana Bird fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-radiance-layer-banana-bird-fossils-track", kind: "meter", label: "Banana Bird fossils", icon: "star", max: 61 }] },
      { id: "dkb-radiance-layer-armadillo-fossils", name: "Armadillo fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-radiance-layer-armadillo-fossils-track", kind: "pips", label: "Armadillo fossils", icon: "star", count: 10 }] },
      { id: "dkb-radiance-layer-sea-urchin-fossils", name: "Sea Urchin fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-radiance-layer-sea-urchin-fossils-track", kind: "check", label: "Sea Urchin fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-groove-layer", title: "Groove Layer", label: "Base Game", layout: "cards", spoiler: true,
    entries: [
      { id: "dkb-groove-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: true, trackables: [{ id: "dkb-groove-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 30 }] },
      { id: "dkb-groove-layer-beaver-alt-color-fossils", name: "Beaver (alt color) fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-groove-layer-beaver-alt-color-fossils-track", kind: "pips", label: "Beaver (alt color) fossils", icon: "star", count: 30 }] },
    ],
  },
  {
    id: "dkb-feast-layer", title: "Feast Layer", label: "Base Game", layout: "cards", spoiler: true,
    entries: [
      { id: "dkb-feast-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: true, trackables: [{ id: "dkb-feast-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 69 }] },
      { id: "dkb-feast-layer-old-tire-fossils", name: "Old Tire fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-feast-layer-old-tire-fossils-track", kind: "meter", label: "Old Tire fossils", icon: "star", max: 61 }] },
      { id: "dkb-feast-layer-cathode-ray-tube-fossils", name: "Cathode-Ray Tube fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-feast-layer-cathode-ray-tube-fossils-track", kind: "pips", label: "Cathode-Ray Tube fossils", icon: "star", count: 10 }] },
      { id: "dkb-feast-layer-robot-fossils", name: "Robot fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-feast-layer-robot-fossils-track", kind: "check", label: "Robot fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-forbidden-layer", title: "Forbidden Layer", label: "Base Game", layout: "cards", spoiler: true,
    entries: [
      { id: "dkb-forbidden-layer-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: true, trackables: [{ id: "dkb-forbidden-layer-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 25 }] },
      { id: "dkb-forbidden-layer-frog-alt-color-fossils", name: "Frog (alt color) fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-forbidden-layer-frog-alt-color-fossils-track", kind: "pips", label: "Frog (alt color) fossils", icon: "star", count: 30 }] },
    ],
  },
  {
    id: "dkb-planet-core", title: "Planet Core", label: "Base Game", layout: "cards", spoiler: true,
    entries: [
      { id: "dkb-planet-core-banandium-missions", name: "Banandium Gem missions", kind: "check", note: "Counts missions, not individual bananas in multi-gem rewards.", spoiler: true, trackables: [{ id: "dkb-planet-core-banandium-missions-track", kind: "meter", label: "Completed gem missions", icon: "star", max: 23 }] },
      { id: "dkb-planet-core-8-bit-barrel-fossils", name: "8-Bit Barrel fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-planet-core-8-bit-barrel-fossils-track", kind: "meter", label: "8-Bit Barrel fossils", icon: "star", max: 31 }] },
      { id: "dkb-planet-core-8-bit-items-fossils", name: "8-Bit Items fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-planet-core-8-bit-items-fossils-track", kind: "pips", label: "8-Bit Items fossils", icon: "star", count: 10 }] },
      { id: "dkb-planet-core-8-bit-dk-fossils", name: "8-Bit DK fossils", kind: "check", spoiler: true, trackables: [{ id: "dkb-planet-core-8-bit-dk-fossils-track", kind: "check", label: "8-Bit DK fossils", icon: "star" }] },
    ],
  },
  {
    id: "dkb-postgame", title: "Postgame", label: "After the credits", layout: "cards", spoiler: true,
    entries: [
      { id: "dkb-postgame-elder-rehearsals", name: "Elder rehearsals", kind: "check", spoiler: true, trackables: [{ id: "dkb-postgame-elder-rehearsals-track", kind: "check", label: "Complete the elders’ rehearsals", icon: "star" }] },
      { id: "dkb-postgame-pauline-concert", name: "Pauline concert", kind: "check", spoiler: true, trackables: [{ id: "dkb-postgame-pauline-concert-track", kind: "check", label: "Attend Pauline’s concert", icon: "star" }] },
    ],
  },
  {
    id: "dkb-dlc-dk-island", title: "DLC: DK Island", label: "DK Island & Emerald Rush", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-dk-island-exploration", name: "DK Island exploration", kind: "check", spoiler: false, trackables: [{ id: "dkb-dk-island-exploration-track", kind: "check", label: "Explore DK Island", icon: "tick" }] },
      { id: "dkb-dk-island-statues", name: "Character statues", kind: "check", spoiler: false, trackables: [{ id: "dkb-dk-island-statues-track", kind: "check", label: "Decorate DK Island with statues", icon: "star" }] },
      { id: "dkb-dk-island-banandiumtone-puzzles", name: "Banandiumtone puzzles", kind: "check", spoiler: false, trackables: [{ id: "dkb-dk-island-banandiumtone-puzzles-track", kind: "pips", label: "Complete eight puzzles", icon: "star", count: 8 }] },
    ],
  },
  {
    id: "dkb-dlc-emerald-rush", title: "DLC: Emerald Rush", label: "DK Island & Emerald Rush", layout: "cards", spoiler: false,
    entries: [
      { id: "dkb-emerald-rush-challenges", name: "Emerald Rush", kind: "check", spoiler: false, trackables: [{ id: "dkb-emerald-rush-challenges-track", kind: "check", label: "Complete an Emerald Rush challenge", icon: "tick" }] },
      { id: "dkb-emerald-rush-employee-id", name: "VoidCo Employee ID", kind: "check", spoiler: false, trackables: [{ id: "dkb-emerald-rush-employee-id-track", kind: "check", label: "Reach 90 rating points", icon: "star" }] },
      { id: "dkb-emerald-rush-bow-tie", name: "VoidCo Bow Tie", kind: "check", spoiler: false, trackables: [{ id: "dkb-emerald-rush-bow-tie-track", kind: "check", label: "Reach 2,000 rating points", icon: "star" }] },
    ],
  },
  ],
  goals: [
    { id: "dkb-finish-story", name: "Complete the story", kind: "check", spoiler: true, trackables: [{ id: "dkb-finish-story-track", kind: "check", label: "Finish the main story", icon: "star" }] },
    { id: "dkb-all-banandium-missions", name: "All Banandium missions", kind: "check", spoiler: true, trackables: [{ id: "dkb-all-banandium-missions-track", kind: "check", label: "Complete all 777 gem missions", icon: "star" }] },
    { id: "dkb-all-fossils", name: "All fossils", kind: "check", spoiler: false, trackables: [{ id: "dkb-all-fossils-track", kind: "check", label: "Collect every fossil", icon: "star" }] },
    { id: "dkb-max-bananas", name: "Banana counter", kind: "check", spoiler: false, trackables: [{ id: "dkb-max-bananas-track", kind: "check", label: "Reach 1,000 bananas with Chip Exchange", icon: "star" }] },
  ],
  stats: [
    { label: "Gem missions", match: { icon: "star", entryKind: "check" }, count: "units" },
    { label: "DLC rewards", match: { icon: "star" }, count: "units" },
    { label: "Other objectives", match: { icon: "tick" }, count: "units" },
  ],
  achievements,
} satisfies Game;

export default game;
