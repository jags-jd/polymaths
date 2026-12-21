import type { ArtManifest } from "@/lib/games/schema";

/**
 * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed
 * placeholder; log each image's source here when you add it.
 */
const art: ArtManifest = {
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smm2-ach-builder-mario-statue-complete": {
    file: "card-8c4f7afcf3.webp",
    alt: "Golden Builder Mario statue — Builder Mario Statue complete",
    source: "https://mario.wiki.gallery/images/a/a2/Builder_Mario_Run.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smm2-ach-taskmasters-full-list": {
    file: "card-c2b8ff1653.webp",
    alt: "Builder Toad with a checklist — Taskmaster’s full list",
    source: "https://mario.wiki.gallery/images/d/d8/Builder_Toad.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.
  "card-smm2-ach-all-character-jobs": {
    file: "card-88b4068b8e.webp",
    alt: "Builder Mario carrying a hammer — All character jobs",
    source: "https://mario.wiki.gallery/images/a/a2/Builder_Mario_Run.png",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.
  cover: {
    file: "cover-9adfb0a9e9.webp",
    alt: "Super Mario Maker 2 cover art: Mario and Luigi in builder’s helmets",
    source: "https://images.igdb.com/igdb/image/upload/t_1080p/co21vy.jpg",
    owner: "Nintendo",
    license: "official-unlicensed",
  },
};

export default art;
