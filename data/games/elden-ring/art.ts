import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: boss, ash, armor
 * and legendary tiles use the themed placeholder until art is added (each
 * with its source logged here).
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-172cf76844.webp",
    alt: "Elden Ring box art: the Elden Ring glowing over the Lands Between",
    source: "https://en.wikipedia.org/wiki/File:Elden_Ring_Box_art.jpg",
    owner: "Bandai Namco / FromSoftware",
    license: "official-unlicensed",
  },
};

export default art;
