import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-24829ca2f8.webp",
    alt: "Pikmin 3 Deluxe Switch box art: blue, yellow and red Pikmin on a log",
    source: "https://www.pikminwiki.com/File:Pikmin3DeluxeBoxartUS.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
