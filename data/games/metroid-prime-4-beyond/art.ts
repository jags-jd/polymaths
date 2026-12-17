import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mp4-ach-all-energy-tanks": {
    file: "card-706d445263.webp",
    alt: "Samus illuminated by violet psychic energy — All 14 Energy Tanks",
    source: "https://www.nintendo.com/jp/games/switch2/bgw5a/abilities/index.html",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mp4-ach-all-missile-expansions": {
    file: "card-dcee57129f.webp",
    alt: "Samus crouching with her arm cannon ready — All 48 Missile Expansions",
    source: "https://www.nintendo.com/en-gb/Games/Nintendo-Switch-2-Edition/Metroid-Prime-4-Beyond-Nintendo-Switch-2-Edition-2790001.html",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mp4-ach-all-shot-expansions": {
    file: "card-98c23436d8.webp",
    alt: "Samus aiming her arm cannon against the stars — All 45 Shot Expansions",
    source: "https://www.nintendo.com/en-gb/Games/Nintendo-Switch-2-Edition/Metroid-Prime-4-Beyond-Nintendo-Switch-2-Edition-2790001.html",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mp4-ach-best-ending": {
    file: "card-90d3170317.webp",
    alt: "A Lamorn raising one hand — The full story",
    source: "https://www.nintendo.com/jp/games/switch2/bgw5a/story/index.html",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-mp4-ach-hard-mode": {
    file: "card-a89063345e.webp",
    alt: "Sylux flanked by Metroids in fiery backlight — Hard Mode cleared",
    source: "https://www.nintendo.com/jp/games/switch2/bgw5a/story/index.html",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-1a20c443f0.webp",
    alt: "Metroid Prime 4: Beyond cover art: Samus reaching out with a glowing hand",
    source: "https://en.wikipedia.org/wiki/File:Metroid_Prime_4_Beyond_cover_art.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
