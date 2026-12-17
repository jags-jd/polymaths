import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-7127ac01bc.webp",
    alt: "Pikmin 4 cover art: Pikmin and the rescue pup Oatchi in a garden",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/coba9h.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
