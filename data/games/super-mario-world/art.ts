import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Super Mario World uses our own
 * pixel icons (components/icons/super-mario-world); the only image is the cover.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-moons-7": {
    file: "card-1fcfc102aa.webp",
    alt: "All 7 3-Up Moons card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-special-zone-cleared": {
    file: "card-a8e3e3574b.webp",
    alt: "Cleared the Special Zone card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-exits-96": {
    file: "card-d8a2118cf2.webp",
    alt: "All 96 exits card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-star-world-cleared": {
    file: "card-9c14c552b7.webp",
    alt: "Cleared Star World card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-secret-exits-24": {
    file: "card-39a6754749.webp",
    alt: "All 24 secret exits card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-dragon-coins-250": {
    file: "card-47f4845c48.webp",
    alt: "All 250 Dragon Coins card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smw-ach-bowser-both-doors": {
    file: "card-73f0368862.webp",
    alt: "Beat Bowser both ways card",
    source: "https://www.nintendo.com",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.
  hero: {
    file: "hero-c63772fb90.webp",
    alt: "smw platinum",
    source: "https://altarofgaming.com/game/super-mario-world/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-6b65cc6132.webp",
    alt: "Super Mario World box art: Mario riding Yoshi",
    source: "https://en.wikipedia.org/wiki/File:Super_Mario_World_Coverart.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
