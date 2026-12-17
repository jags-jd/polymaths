import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-b27a01c407.webp",
    alt: "Luigi’s Mansion 3 Switch box art: a frightened Luigi below an upside-down Gooigi",
    source: "https://www.mariowiki.com/File:Luigi%27s_Mansion_3_Boxart.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
