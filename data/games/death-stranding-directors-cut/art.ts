import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-structure-collection-complete": {
    file: "card-0d5ad64837.webp",
    alt: "Sam crossing a chiral bridge — Master of structures",
    source: "https://gmedia.playstation.com/is/image/SIEPDC/death-stranding-directors-cut-chiral-bridges-screen-01-ps5-en-22sep21?$100px$",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-chip-collection-complete": {
    file: "card-fef6c33a35.webp",
    alt: "Sam holding a memory chip — Every Memory Chip",
    source: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1190460/ss_cfff3513cdbdac17116fafd2d3044d06feb8cd31.1920x1080.jpg?t=1766014863",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-challenge-collection-complete": {
    file: "card-3827f64d84.webp",
    alt: "Sam tackling the firing range — Every drill and ranked event",
    source: "https://gmedia.playstation.com/is/image/SIEPDC/death-stranding-directors-cut-screenshot-04-announce-en-01jul21?$100px$",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-race-s-ranks": {
    file: "card-7d6481b7b2.webp",
    alt: "Red roadster on a wet racetrack — S rank on every course",
    source: "https://deathstrandingpc.505games.com/wp-content/uploads/2022/03/DSDC_PC_RaceTrack_002.png",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-premium-deliveries": {
    file: "card-056148e61f.webp",
    alt: "Sam carrying cargo — Premium porter",
    source: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1850570/ss_f64a1140651ff5af30eb63bb6e5b41753d00a98e.1920x1080.jpg?t=1793287496",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-star-collection-complete": {
    file: "card-63da9b382f.webp",
    alt: "Five-star connection challenge — Five stars everywhere",
    source: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1190460/ss_5c87140a20603a3c642d149ddb429331249a2810.1920x1080.jpg?t=1766014863",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-dsdc-ach-trophy-collection-complete": {
    file: "card-aad3c9170c.webp",
    alt: "Sam Porter Bridges — Every trophy",
    source: "https://gmedia.playstation.com/is/image/SIEPDC/death-stranding-directors-cut-hero-01-en-12march24?$100px$",
    owner: "Kojima Productions / Sony Interactive Entertainment",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-7c05969234.webp",
    alt: "Death Stranding cover art: Sam Porter Bridges in his hood",
    source: "https://en.wikipedia.org/wiki/File:Death_Stranding.jpg",
    owner: "Sony Interactive Entertainment / Kojima Productions",
    license: "official-unlicensed",
  },
};

export default art;
