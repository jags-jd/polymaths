import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-437d72e88d.webp",
    alt: "Super Mario Maker 2 Switch box art: Mario and Luigi in builder’s helmets",
    source: "https://www.mariowiki.com/File:SMM2_Box_Art.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
