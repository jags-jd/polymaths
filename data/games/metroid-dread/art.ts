import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-md-ach-ending-gallery-complete": {
    file: "card-eabb3e7e49.webp",
    alt: "Samus raising her arm cannon against a red sky — Ending gallery complete",
    source: "https://metroid.nintendo.com/dread/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-md-ach-every-pickup-on-zdr": {
    file: "card-122a52b0a0.webp",
    alt: "Samus in her blue and white Power Suit — Every pickup on ZDR",
    source: "https://metroid.nintendo.com/dread/samus/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-md-ach-dread-mode-cleared": {
    file: "card-8eec443d99.webp",
    alt: "An E.M.M.I. tracking Samus — Dread Mode cleared",
    source: "https://metroid.nintendo.com/dread/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-md-ach-dread-rush-cleared": {
    file: "card-89a8738840.webp",
    alt: "Chozo warrior with a spear — Dread Rush cleared",
    source: "https://metroid.nintendo.com/dread/media/",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-b80e84af6f.webp",
    alt: "Metroid Dread Nintendo Switch cover art",
    source: "https://en.wikipedia.org/wiki/File:Metroid_Dread_Banner.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
