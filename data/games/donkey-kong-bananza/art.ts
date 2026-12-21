import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dkb-ach-banandiumtone-puzzles": {
    file: "card-f1733fae11.webp",
    alt: "Banandiumtone puzzle — Every Banandiumtone puzzle",
    source: "https://mario.wiki.gallery/images/3/36/Banandiumtone.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dkb-ach-elder-rehearsals": {
    file: "card-15f96b2868.webp",
    alt: "Kong Elder — Every elder's rehearsal",
    source: "https://mario.wiki.gallery/images/b/b9/DKB_Kong_Elder.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dkb-ach-emerald-rush-2000": {
    file: "card-6f4217a1c5.webp",
    alt: "Emerald Rush challenge — Emerald Rush legend",
    source: "https://mario.wiki.gallery/images/d/de/DK_Emerald_Rush.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dkb-ach-1000-bananas": {
    file: "card-2654304fde.webp",
    alt: "Donkey Kong and Pauline — 1,000 bananas",
    source: "https://mario.wiki.gallery/images/8/8b/DKB_DK_Pauline_Run.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dkb-ach-all-fossils": {
    file: "card-534e1e68b1.webp",
    alt: "Donkey Kong searching for fossils — Every fossil",
    source: "https://mario.wiki.gallery/images/6/6e/DKB_Thinking_DK.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dkb-ach-all-gem-missions": {
    file: "card-e9405cf332.webp",
    alt: "Donkey Kong with a Banandium Gem — Every Banandium Gem mission",
    source: "https://mario.wiki.gallery/images/a/a0/DKB_DK_Banandium.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.
  hero: {
    file: "hero-f0fd99eb2e.webp",
    alt: "DKB",
    source: "https://catwithmonocle.com/news/2025/04/03/donkey-kong-bananza-wallpapers/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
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
