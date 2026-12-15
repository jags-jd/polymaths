import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-898d65c149.webp",
    alt: "Ratchet & Clank: Rift Apart cover art: Ratchet and Rivet on either side of a rift",
    source: "https://en.wikipedia.org/wiki/File:Ratchet_%26_Clank_-_Rift_Apart.png",
    owner: "Sony Interactive Entertainment / Insomniac Games",
    license: "official-unlicensed",
  },
};

export default art;
