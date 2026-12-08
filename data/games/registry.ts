import eldenRingArt from "@/data/games/elden-ring/art";
import eldenRingCover from "@/data/games/elden-ring/cover.json";
import eldenRing from "@/data/games/elden-ring/index";
import finalFantasyViiRemakeIntergradeArt from "@/data/games/final-fantasy-vii-remake-intergrade/art";
import finalFantasyViiRemakeIntergradeCover from "@/data/games/final-fantasy-vii-remake-intergrade/cover.json";
import finalFantasyViiRemakeIntergrade from "@/data/games/final-fantasy-vii-remake-intergrade/index";
import stellarBladeArt from "@/data/games/stellar-blade/art";
import stellarBladeCover from "@/data/games/stellar-blade/cover.json";
import stellarBlade from "@/data/games/stellar-blade/index";
import superMarioWorldArt from "@/data/games/super-mario-world/art";
import superMarioWorldCover from "@/data/games/super-mario-world/cover.json";
import superMarioWorld from "@/data/games/super-mario-world/index";
import yoshisCraftedWorldArt from "@/data/games/yoshis-crafted-world/art";
import yoshisCraftedWorldCover from "@/data/games/yoshis-crafted-world/cover.json";
import yoshisCraftedWorld from "@/data/games/yoshis-crafted-world/index";
import donkeyKongBananzaArt from "@/data/games/donkey-kong-bananza/art";
import donkeyKongBananzaCover from "@/data/games/donkey-kong-bananza/cover.json";
import donkeyKongBananza from "@/data/games/donkey-kong-bananza/index";
import type { CoverCrop } from "@/lib/games/cover";
import type { ArtManifest, Game } from "@/lib/games/schema";

/**
 * Ordered list of supported games, each with its art manifest and how its
 * cover is cropped (`cover.json`, written by the crop tool at /dev/covers).
 * Add a game here after following docs/adding-a-game.md.
 */
export type RegisteredGame = { game: Game; art: ArtManifest; cover?: CoverCrop };

export const registry: readonly RegisteredGame[] = [
  { game: superMarioWorld, art: superMarioWorldArt, cover: superMarioWorldCover as CoverCrop },
  { game: yoshisCraftedWorld, art: yoshisCraftedWorldArt, cover: yoshisCraftedWorldCover as CoverCrop },
  { game: stellarBlade, art: stellarBladeArt, cover: stellarBladeCover as CoverCrop },
  { game: eldenRing, art: eldenRingArt, cover: eldenRingCover as CoverCrop },
  { game: finalFantasyViiRemakeIntergrade, art: finalFantasyViiRemakeIntergradeArt, cover: finalFantasyViiRemakeIntergradeCover as CoverCrop },
  { game: donkeyKongBananza, art: donkeyKongBananzaArt, cover: donkeyKongBananzaCover as CoverCrop },
];

export const games: readonly Game[] = registry.map((entry) => entry.game);
