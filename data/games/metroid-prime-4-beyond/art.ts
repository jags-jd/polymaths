import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-1a20c443f0.webp",
    alt: "Metroid Prime 4: Beyond cover art: Samus reaching out with a glowing hand",
    source: "https://en.wikipedia.org/wiki/File:Metroid_Prime_4_Beyond_cover_art.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
