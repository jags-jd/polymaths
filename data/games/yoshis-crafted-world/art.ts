import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: costume tiles use
 * the themed placeholder until art is added (each with its source logged here).
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-4c43b71ede.jpg",
    alt: "Yoshi's Crafted World cover art: Yoshi in a cardboard world",
    source: "https://en.wikipedia.org/wiki/File:Yoshi%27s_Crafted_World.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
