import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: costume tiles use
 * the themed placeholder until art is added (each with its source logged here).
 */
const art: ArtManifest = {
  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.
  hero: {
    file: "hero-f897391e11.webp",
    alt: "yoshicw",
    source: "https://catwithmonocle.com/news/2019/03/27/yoshi-crafted-world-cover-wallpaper/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-30df88a7f8.webp",
    alt: "Yoshi's Crafted World cover art: Yoshi in a cardboard world",
    source: "https://en.wikipedia.org/wiki/File:Yoshi%27s_Crafted_World.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
