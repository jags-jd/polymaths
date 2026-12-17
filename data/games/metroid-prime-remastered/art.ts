import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mpr-ach-hard-mode-clear": {
    file: "card-3ad42f48d9.webp",
    alt: "Samus firing her arm cannon at Ridley — Hard Mode clear",
    source: "https://wall.alphacoders.com/big.php?i=997522",
    owner: "Artist uncredited (Alpha Coders) · Metroid © Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mpr-ach-all-items-acquired": {
    file: "card-42e0553069.webp",
    alt: "Samus descending in front of Tallon IV — All items acquired",
    source: "https://www.nintendo.com/jp/switch/a3sda/index.html",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mpr-ach-complete-log-book": {
    file: "card-d50447388f.webp",
    alt: "A glowing Tallon Metroid — Complete Log Book",
    source: "https://metroid.retropixel.net/games/mprime/artwork/character_metroid_01_hd.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-f1ecfd5877.webp",
    alt: "Metroid Prime Remastered cover art: Samus Aran in her Varia Suit",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/cobbn9.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
