import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: boss, ash, armor
 * and legendary tiles use the themed placeholder until art is added (each
 * with its source logged here).
 */
const art: ArtManifest = {
  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.
  hero: {
    file: "hero-f1d2439b9a.webp",
    alt: "ERSOTET",
    source: "https://gamerant.com/elden-ring-shadow-erdtree-lands-between-open-world-comparison/",
    owner: "From Soft",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-172cf76844.webp",
    alt: "Elden Ring box art: the Elden Ring glowing over the Lands Between",
    source: "https://en.wikipedia.org/wiki/File:Elden_Ring_Box_art.jpg",
    owner: "Bandai Namco / FromSoftware",
    license: "official-unlicensed",
  },
};

export default art;
