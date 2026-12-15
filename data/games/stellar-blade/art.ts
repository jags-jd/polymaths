import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Cover, hero and gold achievement
 * cards; boss and suit tiles use the themed placeholder until art is added (each with its source
 * logged here).
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-suits": {
    file: "card-8fe4ee66c3.webp",
    alt: "Every Nano Suit card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-scarlet": {
    file: "card-b9c40105b7.webp",
    alt: "Scarlet defeated card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-bosses": {
    file: "card-e27f523283.webp",
    alt: "Every boss defeated card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-endings": {
    file: "card-3a788852aa.webp",
    alt: "Every ending card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-side-quests": {
    file: "card-b0d03b693d.webp",
    alt: "Every side quest card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-cans": {
    file: "card-91ceb183f9.webp",
    alt: "Can Collector card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-new-game-plus": {
    file: "card-29fa3a4583.webp",
    alt: "New Game+ finished card",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.
  hero: {
    file: "hero-fc3299dcac.webp",
    alt: "Stellar Blade",
    source: "https://www.reddit.com/r/stellarblade/comments/1hqpwha/stellar_blade_4k_new_years_images_for_your/",
    owner: "Shift Up",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-da7bd37c03.webp",
    alt: "Stellar Blade cover art: Eve falling towards Earth",
    source: "https://en.wikipedia.org/wiki/File:Stellar_Blade_Pre_Order_Box.png",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
};

export default art;
