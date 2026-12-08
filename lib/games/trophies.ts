import trophyArt from "@/data/trophies/art";
import type { AchievementTier } from "@/lib/games/schema";

/**
 * The trophy image for an achievement tier (Jan's art, the same in every game;
 * data/trophies/art.ts, files in public/trophies/). `data:validate` makes sure
 * every tier has one.
 */
export function trophySrc(tier: AchievementTier): string {
  return `/trophies/${trophyArt[tier]!.file}`;
}
