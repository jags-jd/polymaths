import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-482a3ccbf6.webp",
    alt: "Donkey Kong Country Returns HD Switch box art: Donkey Kong and Diddy Kong in the jungle",
    source: "https://www.mariowiki.com/File:Donkey_Kong_Country_Returns_HD_US_box_art.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
