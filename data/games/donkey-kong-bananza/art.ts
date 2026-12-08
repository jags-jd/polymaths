import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-bff2480423.webp",
    alt: "Nintendo",
    source: "https://cdn-image-f3580964b8e711e5b95f2ff191a1c838.baas.nintendo.com/1/29d49506ba3be4c6",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
