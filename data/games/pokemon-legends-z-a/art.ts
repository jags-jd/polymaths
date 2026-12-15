import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-77d3e77b1b.webp",
    alt: "Pokémon Legends: Z-A box art",
    source: "https://en.wikipedia.org/wiki/File:Pokemon_Legends_Z-A_Key_Art_Logo.png",
    owner: "The Pokémon Company / Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
