import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-701295e03d.webp",
    alt: "The Legend of Zelda: Link's Awakening cover art: Link on Koholint Island below the Wind Fish's egg",
    source: "https://en.wikipedia.org/wiki/File:The_Legend_of_Zelda_Link%27s_Awakening_(2019_video_game).jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
