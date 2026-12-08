import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: boss tiles use the
 * themed placeholder until art is added (each with its source logged here).
 */
const art: ArtManifest = {
  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.
  hero: {
    file: "hero-39fd8d39b5.webp",
    alt: "ffviiri",
    source: "https://wccftech.com/final-fantasy-vii-remake-intergrade-new-screenshots-showcase-ramuh-fort-condor-and-more/",
    owner: "Square enix",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-ec0b10fb0e.webp",
    alt: "Final Fantasy VII Remake cover art: Cloud facing Shinra headquarters",
    source: "https://en.wikipedia.org/wiki/File:FFVIIRemake.png",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
};

export default art;
