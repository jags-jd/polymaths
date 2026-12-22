import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Only the cover so far: boss, ash, armor
 * and legendary tiles use the themed placeholder until art is added (each
 * with its source logged here).
 */
const art: ArtManifest = {
  "card-er-ach-golden-seeds-30": {
    file: "card-a34c576d1c.webp",
    alt: "A Golden Seed beneath a glowing sapling — 30 Golden Seeds",
    owner: "Polymaths",
    license: "original",
  },
  "card-er-ach-scadutree-fragments-50": {
    file: "card-da0fb5ecbf.webp",
    alt: "A glowing fragment beneath the Scadutree — 50 Scadutree Fragments",
    owner: "Polymaths",
    license: "original",
  },
  "card-er-ach-spirit-ashes-84": {
    file: "card-5198a91be7.webp",
    alt: "Three spectral wolves under the moon — All 84 spirit ashes",
    owner: "Polymaths",
    license: "original",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-er-ach-malenia": {
    file: "card-7511457f9c.webp",
    alt: "Malenia in her winged helmet — Felled Malenia, Blade of Miquella",
    source: "https://wallpaperbat.com/img/141072754-malenia-blade-of-miquella-elden-ring.jpg",
    owner: "FromSoftware / Bandai Namco Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-er-ach-promised-consort-radahn": {
    file: "card-b156442554.webp",
    alt: "Radahn and Miquella — Felled Promised Consort Radahn",
    source: "https://static.tvtropes.org/pmwiki/pub/images/consort_of_miquella.png",
    owner: "FromSoftware / Bandai Namco Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-er-ach-dlc-bosses-51": {
    file: "card-39b029e57f.webp",
    alt: "Messmer the Impaler in flames — All 51 Shadow of the Erdtree bosses felled",
    source: "https://media.esports.gg/uploads/2024/02/messmer-the-impaler-elden-ring-shadow-of-the-erdtree.jpg",
    owner: "FromSoftware / Bandai Namco Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-er-ach-endings-6": {
    file: "card-367cd16364.webp",
    alt: "Ranni in moonlight — All six endings",
    source: "https://artfiles.alphacoders.com/153/153320.jpg",
    owner: "FromSoftware / Bandai Namco Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-er-ach-bosses-168": {
    file: "card-6f51c6e2ae.webp",
    alt: "Radagon raising his hammer — All 168 base game bosses felled",
    source: "https://artfiles.alphacoders.com/154/thumb-1920-154340.jpg",
    owner: "FromSoftware / Bandai Namco Entertainment",
    license: "official-unlicensed",
  },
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
