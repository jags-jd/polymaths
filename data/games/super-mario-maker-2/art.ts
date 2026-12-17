import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-9adfb0a9e9.webp",
    alt: "Super Mario Maker 2 cover art: Mario and Luigi in builder’s helmets",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/co21vy.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
