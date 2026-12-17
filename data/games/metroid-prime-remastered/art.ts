import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-035f7e998f.webp",
    alt: "Metroid Prime Remastered Switch box art: Samus Aran in her Varia Suit",
    source: "https://www.metroidwiki.org/wiki/File:MPR_Cover_NA.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
