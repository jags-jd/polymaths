import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sm-ach-every-boss-defeated": {
    file: "card-d88e706ee2.webp",
    alt: "Ridley boss challenge — Every boss defeated",
    source: "https://metroiddatabase.com/wp-content/uploads/Super-Metroid/art/smart_ridley01.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sm-ach-all-three-endings": {
    file: "card-a0c155227e.webp",
    alt: "Super Metroid ending — All three endings",
    source: "https://01nintendo.com/wp-content/uploads/2019/11/end-5h.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sm-ach-100-item-collection": {
    file: "card-ca8f89c76f.webp",
    alt: "Samus and her equipment — 100% item collection",
    source: "https://metroiddatabase.com/wp-content/uploads/Super-Metroid/art/smart_sam01.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-0c8bd5c945.webp",
    alt: "Super Metroid SNES box art featuring Samus Aran and Ridley",
    source: "https://en.wikipedia.org/wiki/File:Smetroidbox.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
