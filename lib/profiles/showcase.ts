import { z } from "zod";

import { defaultShowcase, earnedAchievements, isAchievementHidden, type EarnedAchievement } from "@/lib/games/achievements";
import { ID_PATTERN } from "@/lib/games/ids";
import type { Hero } from "@/lib/games/load";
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
 */

export const SHOWCASE_MAX = 12;
export const FEATURED_MAX = 4;

export type ShowcaseRow = { achievement_id: string; position: number; featured: boolean };

export type ShowcaseItem = EarnedAchievement & { featured: boolean };

export function resolveShowcase(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  rows: readonly ShowcaseRow[],
): ShowcaseItem[] {
  const earnedByGame = new Map(games.map((game) => [game.slug, earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS)]));

  if (rows.length === 0) {
    const earned = games.flatMap((game) => earnedByGame.get(game.slug)!.map((achievement) => ({ game, achievement })));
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
    if (!achievement || seen.has(achievement.id)) continue;
    seen.add(achievement.id);
    shown.push({ game: found.game, achievement, featured: row.featured });
  }
  // Featured first (the table already keeps them in positions 1–4).
  return [...shown.filter((s) => s.featured).slice(0, FEATURED_MAX), ...shown.filter((s) => !s.featured)].slice(0, SHOWCASE_MAX);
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

/** Every achievement a player can put in their showcase: what they've earned, highest ladder steps only. */
export function earnedForShowcase(games: readonly Game[], progressBySlug: ReadonlyMap<string, ProgressMap>): EarnedAchievement[] {
  return games.flatMap((game) => earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS).map((achievement) => ({ game, achievement })));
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
): { ok: true; items: ShowcaseChoice } | { ok: false; error: string } {
  const parsed = showcaseChoiceSchema.safeParse(choice);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "That showcase isn't valid." };
  const items = parsed.data;
  if (new Set(items.map((i) => i.id)).size !== items.length) return { ok: false, error: "An achievement is in your showcase twice." };
  if (items.filter((i) => i.featured).length > FEATURED_MAX) return { ok: false, error: `Up to ${FEATURED_MAX} featured achievements.` };
  const earned = new Set(earnedForShowcase(games, progressBySlug).map((e) => e.achievement.id));
  if (items.some((i) => !earned.has(i.id))) return { ok: false, error: "Your showcase has an achievement you haven't earned (yet). Reload and try again." };
  return { ok: true, items: [...items.filter((i) => i.featured), ...items.filter((i) => !i.featured)] };
}
