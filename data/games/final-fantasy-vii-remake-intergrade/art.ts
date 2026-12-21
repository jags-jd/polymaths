import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: boss tiles use the
 * themed placeholder until art is added (each with its source logged here).
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-pride-and-joy-mk-05": {
    file: "card-78bf4de296.webp",
    alt: "Yuffie and Sonon facing Pride and Joy Mk 0.5 — Pride and Joy Mk 0.5",
    source: "https://samurai-gamers.com/wp-content/uploads/2021/06/FF7-Remake-Intergrade-Pride-and-Joy-Mk.-0.5.jpg",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-road-to-revenge": {
    file: "card-e3a7ea6e7e.webp",
    alt: "Yuffie and Sonon back to back — The Road to Revenge",
    source: "https://fyre.cdn.sewest.net/ffvii-hub/632d2763bc7b1f7b181baadb/yuffie-and-sonon-cropped-6205690-5466374814153292.jpg",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-hardened-veteran": {
    file: "card-c64409e2f1.webp",
    alt: "Buster Sword overlooking Midgar — Hardened Veteran",
    source: "https://gmedia.playstation.com/is/image/SIEPDC/final-fantasy-vii-remake-may-2019-screen-06-ps4-en-28may19?$100px$",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-pride-and-joy-prototype": {
    file: "card-d956e88054.webp",
    alt: "Pride and Joy in the combat simulator — Pride and Joy Prototype",
    source: "https://www.wow-pro.com/wp-content/uploads/2022/02/Top-Secrets-Guide-CAPTURE.00_10_55_07.Still068.jpg",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-every-manuscript": {
    file: "card-a4f3696b39.webp",
    alt: "Red manuscript overlooking Midgar — Every manuscript",
    source: "https://images.rpgsite.net/image/a3ecf1c/115960/article/ff7-remake-weapon-upgrades-sp-manuscripts.png",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-weiss": {
    file: "card-5eb5dab92e.webp",
    alt: "Weiss the Immaculate — Weiss the Immaculate",
    source: "https://samurai-gamers.com/wp-content/uploads/2021/06/FF7-Remake-Intergrade-Weiss-the-Immaculate-Boss-Guide-1.jpg",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-ff7r-ach-every-boss": {
    file: "card-bcf41c817b.webp",
    alt: "Final Fantasy VII Remake boss challenge — Every boss",
    source: "https://gmedia.playstation.com/is/image/SIEPDC/final-fantasy-vii-remake-hero-desktop-01-ps4-en-13oct20?$100px$",
    owner: "Square Enix",
    license: "official-unlicensed",
  },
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
