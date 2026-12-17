import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Cover, hero and gold achievement
 * cards; boss and suit tiles use the themed placeholder until art is added (each with its source
 * logged here).
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-suits": {
    file: "card-ed0a065ea3.webp",
    alt: "Silver-haired EVE in black under amber lights — Every Nano Suit",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-scarlet": {
    file: "card-60782661e2.webp",
    alt: "Scarlet beneath her wide hat in a crimson field — Scarlet defeated",
    source: "https://image.api.playstation.com/vulcan/ap/rnd/202506/0211/dc091584dd1b4ddd9c213f1c421cf6a1921fb913db464288.jpg",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-bosses": {
    file: "card-9e5ff9ae39.webp",
    alt: "Raven drawing a glowing blue blade — Every boss defeated",
    source: "https://i.pinimg.com/736x/8d/86/dd/8d86dde9bc529351a1805c416d0578dd.jpg",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-endings": {
    file: "card-dd8b785b45.webp",
    alt: "Winged EVE against a fiery sky — Every ending",
    source: "https://www.playstation.com/en-us/games/stellar-blade/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-side-quests": {
    file: "card-6086b34c43.webp",
    alt: "Two women framed by festive lights in a split portrait — Every side quest",
    source: "https://www.reddit.com/r/stellarblade/comments/1hqpwha/stellar_blade_4k_new_years_images_for_your/",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-all-cans": {
    file: "card-2e79b4f161.webp",
    alt: "EVE holding a green Pixie can — Can Collector",
    source: "https://static.actugaming.net/media/2024/04/stellar-blade-288-2048x1152.jpg",
    owner: "Sony Interactive Entertainment / Shift Up",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-sb-ach-new-game-plus": {
    file: "card-d5205eddb9.webp",
    alt: "Providence in blue light — New Game+ finished",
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
