import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-89c3f0e4c7.webp",
    alt: "Luigi’s Mansion 3 cover art: a frightened Luigi below an upside-down Gooigi",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/co22a9.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
