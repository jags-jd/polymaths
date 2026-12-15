import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-981e3d4485.webp",
    alt: "Mario vs. Donkey Kong cover art for Nintendo Switch",
    source: "https://en.wikipedia.org/wiki/File:Mario_vs._Donkey_Kong_Nintendo_Switch_remake_icon.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
