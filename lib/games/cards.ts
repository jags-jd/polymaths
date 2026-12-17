import type { Achievement, AchievementTier, ArtManifest, Game } from "@/lib/games/schema";

/**
 * Custom achievement cards (Jan, 2026-12-14): a portrait trading-card image
 * for a gold achievement. Since 2026-12-17 the profile shelf is these cards:
 * a gold achievement goes on the shelf only once it has a card (the player
 * picks which, up to 32; lib/profiles/showcase.ts). See docs/themes.md, "Showcase".
 *
 * A card is an entry in the game's art.ts keyed `card-<achievement id>`
 * (`public/games/<slug>/card-<hash>.webp`), written by the card tool at
 * /dev/cards (dev only). Pure: no registry here (this file reaches the browser).
 */

/** Which tiers may have a card (Jan: "certain gold achievements"). */
export const CARD_TIERS: readonly AchievementTier[] = ["gold"];

/** Saved images: WebP, the longest side at most 1000px (a card shows ~250px wide, 2× for sharp screens, with room). */
export const CARD_MAX_SIDE = 1000;

const PREFIX = "card-";

export function cardArtKey(achievementId: string): `card-${string}` {
  return `card-${achievementId}`;
}

export function canHaveCard(achievement: Achievement): boolean {
  return !achievement.retired && CARD_TIERS.includes(achievement.tier);
}

/** Problems with a game's `card-…` art entries: each must name one of its achievements that may have a card. */
export function cardArtProblems(game: Game, art: ArtManifest): string[] {
  const problems: string[] = [];
  for (const key of Object.keys(art)) {
    if (!key.startsWith(PREFIX)) continue;
    const id = key.slice(PREFIX.length);
    const achievement = game.achievements?.find((a) => a.id === id);
    if (!achievement) problems.push(`card "${key}" names achievement "${id}", which this game doesn't have`);
    else if (!canHaveCard(achievement)) problems.push(`card "${key}": only ${CARD_TIERS.join(", ")} achievements (not retired) may have a card`);
  }
  return problems;
}
