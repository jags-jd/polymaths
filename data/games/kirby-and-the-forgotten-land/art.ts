import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-75d42b9b5a.webp",
    alt: "Kirby and the Forgotten Land Switch box art: Kirby in front of an overgrown city",
    source: "https://wikirby.com/wiki/File:KatFL_Boxart_NA.jpg",
    owner: "Nintendo / HAL Laboratory",
    license: "official-unlicensed",
  },
};

export default art;
