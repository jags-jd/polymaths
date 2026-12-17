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
import deathStrandingDirectorsCutArt from "@/data/games/death-stranding-directors-cut/art";
import deathStrandingDirectorsCutCover from "@/data/games/death-stranding-directors-cut/cover.json";
import deathStrandingDirectorsCut from "@/data/games/death-stranding-directors-cut/index";
import metroidPrime4BeyondArt from "@/data/games/metroid-prime-4-beyond/art";
import metroidPrime4BeyondCover from "@/data/games/metroid-prime-4-beyond/cover.json";
import metroidPrime4Beyond from "@/data/games/metroid-prime-4-beyond/index";
import ratchetClankRiftApartArt from "@/data/games/ratchet-clank-rift-apart/art";
import ratchetClankRiftApartCover from "@/data/games/ratchet-clank-rift-apart/cover.json";
import ratchetClankRiftApart from "@/data/games/ratchet-clank-rift-apart/index";
import theLegendOfZeldaLinksAwakeningArt from "@/data/games/the-legend-of-zelda-links-awakening/art";
import theLegendOfZeldaLinksAwakeningCover from "@/data/games/the-legend-of-zelda-links-awakening/cover.json";
import theLegendOfZeldaLinksAwakening from "@/data/games/the-legend-of-zelda-links-awakening/index";
import marioVsDonkeyKongSwitchArt from "@/data/games/mario-vs-donkey-kong-switch/art";
import marioVsDonkeyKongSwitchCover from "@/data/games/mario-vs-donkey-kong-switch/cover.json";
import marioVsDonkeyKongSwitch from "@/data/games/mario-vs-donkey-kong-switch/index";
import metroidDreadArt from "@/data/games/metroid-dread/art";
import metroidDreadCover from "@/data/games/metroid-dread/cover.json";
import metroidDread from "@/data/games/metroid-dread/index";
import pokemonLegendsZAArt from "@/data/games/pokemon-legends-z-a/art";
import pokemonLegendsZACover from "@/data/games/pokemon-legends-z-a/cover.json";
import pokemonLegendsZA from "@/data/games/pokemon-legends-z-a/index";
import superMetroidArt from "@/data/games/super-metroid/art";
import superMetroidCover from "@/data/games/super-metroid/cover.json";
import superMetroid from "@/data/games/super-metroid/index";
import donkeyKongCountryReturnsHdArt from "@/data/games/donkey-kong-country-returns-hd/art";
import donkeyKongCountryReturnsHdCover from "@/data/games/donkey-kong-country-returns-hd/cover.json";
import donkeyKongCountryReturnsHd from "@/data/games/donkey-kong-country-returns-hd/index";
import kirbyAndTheForgottenLandArt from "@/data/games/kirby-and-the-forgotten-land/art";
import kirbyAndTheForgottenLandCover from "@/data/games/kirby-and-the-forgotten-land/cover.json";
import kirbyAndTheForgottenLand from "@/data/games/kirby-and-the-forgotten-land/index";
import luigisMansion3Art from "@/data/games/luigis-mansion-3/art";
import luigisMansion3Cover from "@/data/games/luigis-mansion-3/cover.json";
import luigisMansion3 from "@/data/games/luigis-mansion-3/index";
import metroidPrimeRemasteredArt from "@/data/games/metroid-prime-remastered/art";
import metroidPrimeRemasteredCover from "@/data/games/metroid-prime-remastered/cover.json";
import metroidPrimeRemastered from "@/data/games/metroid-prime-remastered/index";
import pikmin3DeluxeArt from "@/data/games/pikmin-3-deluxe/art";
import pikmin3DeluxeCover from "@/data/games/pikmin-3-deluxe/cover.json";
import pikmin3Deluxe from "@/data/games/pikmin-3-deluxe/index";
import pikmin4Art from "@/data/games/pikmin-4/art";
import pikmin4Cover from "@/data/games/pikmin-4/cover.json";
import pikmin4 from "@/data/games/pikmin-4/index";
import superMarioMaker2Art from "@/data/games/super-mario-maker-2/art";
import superMarioMaker2Cover from "@/data/games/super-mario-maker-2/cover.json";
import superMarioMaker2 from "@/data/games/super-mario-maker-2/index";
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
  { game: deathStrandingDirectorsCut, art: deathStrandingDirectorsCutArt, cover: deathStrandingDirectorsCutCover as CoverCrop },
  { game: metroidPrime4Beyond, art: metroidPrime4BeyondArt, cover: metroidPrime4BeyondCover as CoverCrop },
  { game: ratchetClankRiftApart, art: ratchetClankRiftApartArt, cover: ratchetClankRiftApartCover as CoverCrop },
  { game: theLegendOfZeldaLinksAwakening, art: theLegendOfZeldaLinksAwakeningArt, cover: theLegendOfZeldaLinksAwakeningCover as CoverCrop },
  { game: marioVsDonkeyKongSwitch, art: marioVsDonkeyKongSwitchArt, cover: marioVsDonkeyKongSwitchCover as CoverCrop },
  { game: metroidDread, art: metroidDreadArt, cover: metroidDreadCover as CoverCrop },
  { game: pokemonLegendsZA, art: pokemonLegendsZAArt, cover: pokemonLegendsZACover as CoverCrop },
  { game: superMetroid, art: superMetroidArt, cover: superMetroidCover as CoverCrop },
  { game: donkeyKongCountryReturnsHd, art: donkeyKongCountryReturnsHdArt, cover: donkeyKongCountryReturnsHdCover as CoverCrop },
  { game: kirbyAndTheForgottenLand, art: kirbyAndTheForgottenLandArt, cover: kirbyAndTheForgottenLandCover as CoverCrop },
  { game: luigisMansion3, art: luigisMansion3Art, cover: luigisMansion3Cover as CoverCrop },
  { game: metroidPrimeRemastered, art: metroidPrimeRemasteredArt, cover: metroidPrimeRemasteredCover as CoverCrop },
  { game: pikmin3Deluxe, art: pikmin3DeluxeArt, cover: pikmin3DeluxeCover as CoverCrop },
  { game: pikmin4, art: pikmin4Art, cover: pikmin4Cover as CoverCrop },
  { game: superMarioMaker2, art: superMarioMaker2Art, cover: superMarioMaker2Cover as CoverCrop },
];

export const games: readonly Game[] = registry.map((entry) => entry.game);
