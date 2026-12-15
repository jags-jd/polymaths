import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-b80e84af6f.webp",
    alt: "Metroid Dread Nintendo Switch cover art",
    source: "https://en.wikipedia.org/wiki/File:Metroid_Dread_Banner.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
