import { z } from "zod";

import { defaultShowcase, earnedAchievements, isAchievementHidden, type EarnedAchievement } from "@/lib/games/achievements";
import { ID_PATTERN } from "@/lib/games/ids";
import { CARD_ROW_MAX } from "@/lib/games/cards";
import type { CardArt, Hero } from "@/lib/games/load";
import { EMPTY_PROGRESS, toProgressMap, type ProgressMap, type ProgressRow } from "@/lib/games/progress";
import type { Achievement, AchievementTier, Game } from "@/lib/games/schema";
import { profileHero, type ProfileHero } from "@/lib/themes/tokens";

/**
 * What a profile's showcase shows — docs/decisions/2026-12-03-profile-achievements.md.
 * Pure: takes the games, the owner's progress and their saved `showcase` rows.
 *
 * - No rows: the player's best achievement is featured, the next 11 sit on the shelf.
 * - Rows: in the player's order. An achievement no longer earned disappears
 *   (it comes back in its place when earned again); unknown or retired IDs
 *   are skipped. A ladder step shows the highest step earned in that ladder
 *   ("upgrade in place", Jan 2026-12-07), and each ladder shows once.
 * - Achievements with a custom card (lib/games/cards.ts) are never in it: they
 *   show in the card row instead (`cardRow`), and don't take one of the 12 places.
 */

export const SHOWCASE_MAX = 12;
export const FEATURED_MAX = 4;

export type ShowcaseRow = { achievement_id: string; position: number; featured: boolean };

export type ShowcaseItem = EarnedAchievement & { featured: boolean };

/** `getCard` from lib/games/load (passed in: this file is also bundled for the browser, the game registry mustn't be). */
export type CardOf = (game: Game, achievementId: string) => CardArt | null;

const noCards: CardOf = () => null;

export function resolveShowcase(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  rows: readonly ShowcaseRow[],
  cardOf: CardOf = noCards,
): ShowcaseItem[] {
  const earnedByGame = new Map(games.map((game) => [game.slug, earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS)]));
  const carded = (game: Game, achievement: Achievement) => cardOf(game, achievement.id) !== null;

  if (rows.length === 0) {
    const earned = games.flatMap((game) => earnedByGame.get(game.slug)!.filter((a) => !carded(game, a)).map((achievement) => ({ game, achievement })));
    return defaultShowcase(earned, SHOWCASE_MAX).map((item, i) => ({ ...item, featured: i === 0 }));
  }

  const byId = new Map<string, { game: Game; achievement: Achievement }>();
  for (const game of games) for (const achievement of game.achievements ?? []) byId.set(achievement.id, { game, achievement });

  const shown: ShowcaseItem[] = [];
  const seen = new Set<string>();
  for (const row of [...rows].sort((a, b) => a.position - b.position)) {
    const found = byId.get(row.achievement_id);
    if (!found || found.achievement.retired) continue;
    const earned = earnedByGame.get(found.game.slug)!;
    const ladder = "count" in found.achievement.when ? found.achievement.when.ladder : undefined;
    // A ladder step stands for its ladder: show whichever step is earned now.
    const achievement = ladder
      ? earned.find((a) => "count" in a.when && a.when.ladder === ladder)
      : earned.find((a) => a.id === found.achievement.id);
    if (!achievement || seen.has(achievement.id) || carded(found.game, achievement)) continue;
    seen.add(achievement.id);
    shown.push({ game: found.game, achievement, featured: row.featured });
  }
  // Featured first (the table already keeps them in positions 1–4).
  return [...shown.filter((s) => s.featured).slice(0, FEATURED_MAX), ...shown.filter((s) => !s.featured)].slice(0, SHOWCASE_MAX);
}

/**
 * The card row (Jan, 2026-12-14): every earned achievement with a custom card,
 * automatically, in game order then the game's own order, up to CARD_ROW_MAX.
 * Ladders count by their highest earned step, like the showcase.
 */
export function cardRow(games: readonly Game[], progressBySlug: ReadonlyMap<string, ProgressMap>, cardOf: CardOf): ShowcaseItem[] {
  return earnedForShowcase(games, progressBySlug)
    .filter(({ game, achievement }) => cardOf(game, achievement.id) !== null)
    .slice(0, CARD_ROW_MAX)
    .map((item) => ({ ...item, featured: false }));
}

/** A showcase card as the page sends it to the browser: plain data, no game object. */
export type ShowcaseCard = {
  id: string;
  name: string;
  tier: AchievementTier;
  why: string | null;
  badge: Achievement["badge"];
  gameSlug: string;
  gameTitle: string;
  featured: boolean;
  /** The game's look, for a featured card. */
  look: ProfileHero;
  /** The game's platinum hero image: only on platinum achievements, null when the game has none (lib/games/hero.ts). */
  hero: Hero | null;
  /** The achievement's custom card: set only on the card row's items. */
  card: CardArt | null;
  /** A spoiler this viewer hasn't earned: shown as "Spoiler · tap to reveal". */
  hidden: boolean;
};

/**
 * Cards for a viewer. Spoilers follow the **viewer's** progress, never the
 * owner's; the owner sees all of their own (scope decision).
 */
export function showcaseCards(
  items: readonly ShowcaseItem[],
  viewer: { isOwner: boolean; progressBySlug: ReadonlyMap<string, ProgressMap> },
  /** `getHero` from lib/games/load (passed in: this file is also bundled for the browser, the game registry mustn't be). */
  heroOf: (game: Game) => Hero | null = () => null,
  cardOf: CardOf = noCards,
): ShowcaseCard[] {
  return items.map(({ game, achievement, featured }) => ({
    id: achievement.id,
    name: achievement.name,
    tier: achievement.tier,
    why: achievement.why ?? null,
    badge: achievement.badge,
    gameSlug: game.slug,
    gameTitle: game.title,
    featured,
    look: profileHero(game),
    hero: achievement.tier === "platinum" ? heroOf(game) : null,
    card: cardOf(game, achievement.id),
    hidden: !viewer.isOwner && isAchievementHidden(game, achievement, viewer.progressBySlug.get(game.slug) ?? EMPTY_PROGRESS, false),
  }));
}

/** A player's rows for every game, as one progress map per game slug. */
export function progressBySlug(rows: readonly (ProgressRow & { game_slug: string })[]): Map<string, ProgressMap> {
  const bySlug = new Map<string, ProgressRow[]>();
  for (const row of rows) {
    const list = bySlug.get(row.game_slug);
    if (list) list.push(row);
    else bySlug.set(row.game_slug, [row]);
  }
  return new Map([...bySlug].map(([slug, list]) => [slug, toProgressMap(list)]));
}

// --- Choosing (settings) ----------------------------------------------------------

/** What the settings page sends: achievement IDs in display order, each featured or not. */
export const showcaseChoiceSchema = z
  .array(z.strictObject({ id: z.string().max(200).regex(ID_PATTERN), featured: z.boolean() }))
  .max(SHOWCASE_MAX, `Up to ${SHOWCASE_MAX} achievements.`);

export type ShowcaseChoice = z.infer<typeof showcaseChoiceSchema>;

/**
 * Every achievement a player can put in their showcase: what they've earned,
 * highest ladder steps only, minus those with a custom card (they're in the card row).
 */
export function earnedForShowcase(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  cardOf: CardOf = noCards,
): EarnedAchievement[] {
  return games.flatMap((game) =>
    earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS)
      .filter((achievement) => cardOf(game, achievement.id) === null)
      .map((achievement) => ({ game, achievement })),
  );
}

/**
 * Checks a chosen showcase before it's saved (the database doesn't know the
 * game data): at most 12, at most 4 featured, no repeats, and only what the
 * player has earned. Returns it featured-first, as the table wants.
 */
export function checkShowcaseChoice(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  choice: unknown,
  cardOf: CardOf = noCards,
): { ok: true; items: ShowcaseChoice } | { ok: false; error: string } {
  const parsed = showcaseChoiceSchema.safeParse(choice);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "That showcase isn't valid." };
  // A card achievement lives in the card row: dropped here (an editor opened before it got its card may still send it).
  const cardIds = new Set(games.flatMap((game) => (game.achievements ?? []).filter((a) => cardOf(game, a.id) !== null).map((a) => a.id)));
  const items = parsed.data.filter((i) => !cardIds.has(i.id));
  if (new Set(items.map((i) => i.id)).size !== items.length) return { ok: false, error: "An achievement is in your showcase twice." };
  if (items.filter((i) => i.featured).length > FEATURED_MAX) return { ok: false, error: `Up to ${FEATURED_MAX} featured achievements.` };
  const earned = new Set(earnedForShowcase(games, progressBySlug, cardOf).map((e) => e.achievement.id));
  if (items.some((i) => !earned.has(i.id))) return { ok: false, error: "Your showcase has an achievement you haven't earned (yet). Reload and try again." };
  return { ok: true, items: [...items.filter((i) => i.featured), ...items.filter((i) => !i.featured)] };
}
