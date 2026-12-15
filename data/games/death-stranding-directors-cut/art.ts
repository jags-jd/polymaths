import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-7c05969234.webp",
    alt: "Death Stranding cover art: Sam Porter Bridges in his hood",
    source: "https://en.wikipedia.org/wiki/File:Death_Stranding.jpg",
    owner: "Sony Interactive Entertainment / Kojima Productions",
    license: "official-unlicensed",
  },
};

export default art;
