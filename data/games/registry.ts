import eldenRingArt from "@/data/games/elden-ring/art";
import eldenRing from "@/data/games/elden-ring/index";
import finalFantasyViiRemakeIntergradeArt from "@/data/games/final-fantasy-vii-remake-intergrade/art";
import finalFantasyViiRemakeIntergrade from "@/data/games/final-fantasy-vii-remake-intergrade/index";
import stellarBladeArt from "@/data/games/stellar-blade/art";
import stellarBlade from "@/data/games/stellar-blade/index";
import superMarioWorldArt from "@/data/games/super-mario-world/art";
import superMarioWorld from "@/data/games/super-mario-world/index";
import yoshisCraftedWorldArt from "@/data/games/yoshis-crafted-world/art";
import yoshisCraftedWorld from "@/data/games/yoshis-crafted-world/index";
import type { ArtManifest, Game } from "@/lib/games/schema";

/**
 * Ordered list of supported games, each with its art manifest.
 * Add a game here after following docs/adding-a-game.md.
 */
export type RegisteredGame = { game: Game; art: ArtManifest };

export const registry: readonly RegisteredGame[] = [
  { game: superMarioWorld, art: superMarioWorldArt },
  { game: yoshisCraftedWorld, art: yoshisCraftedWorldArt },
  { game: stellarBlade, art: stellarBladeArt },
  { game: eldenRing, art: eldenRingArt },
  { game: finalFantasyViiRemakeIntergrade, art: finalFantasyViiRemakeIntergradeArt },
];

export const games: readonly Game[] = registry.map((entry) => entry.game);
