import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-922f52534a.webp",
    alt: "Super Metroid SNES box art featuring Samus Aran and Ridley",
    source: "https://en.wikipedia.org/wiki/File:Smetroidbox.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
