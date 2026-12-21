import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mvdk-ach-gifts": {
    file: "card-602ff55421.webp",
    alt: "Donkey Kong with a sack — All 336 presents",
    source: "https://mario.wiki.gallery/images/0/05/MvDK_NS_DK_Bag.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mvdk-ach-stars": {
    file: "card-e5d6a8a3fc.webp",
    alt: "Mario and Mini-Marios — All 136 gold stars",
    source: "https://mario.wiki.gallery/images/f/fc/MvDK_NS_Mario_and_Minis.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mvdk-ach-medals": {
    file: "card-439e26d378.webp",
    alt: "Mario with a key — Every target time beaten",
    source: "https://mario.wiki.gallery/images/9/9f/MvDK_NS_Mario_Holding_Key_2.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-981e3d4485.webp",
    alt: "Mario vs. Donkey Kong cover art for Nintendo Switch",
    source: "https://en.wikipedia.org/wiki/File:Mario_vs._Donkey_Kong_Nintendo_Switch_remake_icon.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
