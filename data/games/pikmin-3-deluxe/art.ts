import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-82c7273701.webp",
    alt: "Pikmin 3 Deluxe cover art: blue, yellow and red Pikmin on a log",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/co8grk.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
