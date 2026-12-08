import type { ArtManifest } from "@/lib/games/schema";

/**
 * The achievement trophies (Jan, 2026-12-08): one image per tier, the same in
 * every game. Files live in public/trophies/. Jan drew them; their navy
 * background was cut out and they were saved as WebP. See CLAUDE.md "Art policy".
 */
const art: ArtManifest = {
  bronze: { file: "bronze.webp", alt: "Bronze trophy", owner: "Jan", license: "original" },
  silver: { file: "silver.webp", alt: "Silver trophy", owner: "Jan", license: "original" },
  gold: { file: "gold.webp", alt: "Gold trophy", owner: "Jan", license: "original" },
  platinum: { file: "platinum.webp", alt: "Platinum trophy", owner: "Jan", license: "original" },
};

export default art;
