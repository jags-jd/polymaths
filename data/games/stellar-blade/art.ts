import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: boss and suit
 * tiles use the themed placeholder until art is added (each with its source
 * logged here).
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-da7bd37c03.webp",
    alt: "Stellar Blade cover art: Eve falling towards Earth",
    source: "https://en.wikipedia.org/wiki/File:Stellar_Blade_Pre_Order_Box.png",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
};

export default art;
