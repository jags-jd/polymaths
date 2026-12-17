import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-8ff44b4b2b.webp",
    alt: "Donkey Kong Country Returns HD cover art: Donkey Kong and Diddy Kong in the jungle",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/cob9sh.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
