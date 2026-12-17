import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-1502213daa.webp",
    alt: "Pikmin 4 Switch box art: Pikmin and the rescue pup Oatchi in a garden",
    source: "https://www.pikminwiki.com/File:Pikmin_4_Box_Art.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
