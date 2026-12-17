import { z } from "zod";

import { earnedAchievements, isAchievementHidden, type EarnedAchievement } from "@/lib/games/achievements";
import { ID_PATTERN } from "@/lib/games/ids";
import type { CardArt, Hero } from "@/lib/games/load";
import { EMPTY_PROGRESS, toProgressMap, type ProgressMap, type ProgressRow } from "@/lib/games/progress";
import type { Achievement, AchievementTier, Game } from "@/lib/games/schema";
import { profileHero, type ProfileHero } from "@/lib/themes/tokens";

/**
 * What a profile's showcase shows — docs/decisions/2026-12-03-profile-achievements.md,
 * docs/decisions/2026-12-17-gold-card-shelf.md. Pure: takes the games, the
 * owner's progress and their saved `showcase` rows.
 *
 * Two parts (Jan, 2026-12-17):
 * - **Featured**: platinum achievements only, up to 4 (the hero carousel).
 * - **Shelf**: gold achievements that have a custom card (lib/games/cards.ts),
 *   up to 32, shown as the whole card. A gold without a card isn't shown.
 *
 * - No rows: the player's first platinum is featured, and every gold with a
 *   card is on the shelf (game order, then the game's own order).
 * - Rows: in the player's order. The tier decides the part, not the saved
 *   flag. An achievement no longer earned disappears (it comes back in its
 *   place when earned again); unknown, retired or unshowable IDs are skipped.
 *   A ladder step shows the highest step earned in that ladder ("upgrade in
 *   place", Jan 2026-12-07), and each ladder shows once.
 */

export const FEATURED_MAX = 4;
export const SHELF_MAX = 32;
/** Featured and shelf together: the table's positions go up to this. */
export const SHOWCASE_MAX = FEATURED_MAX + SHELF_MAX;

export type ShowcaseRow = { achievement_id: string; position: number; featured: boolean };

export type ShowcaseItem = EarnedAchievement & { featured: boolean };

/** `getCard` from lib/games/load (passed in: this file is also bundled for the browser, the game registry mustn't be). */
export type CardOf = (game: Game, achievementId: string) => CardArt | null;

const noCards: CardOf = () => null;

/** Which part an achievement may go in: featured (platinum), the shelf (gold with a card), or neither. */
export function showcasePart(game: Game, achievement: Achievement, cardOf: CardOf = noCards): "featured" | "shelf" | null {
  if (achievement.tier === "platinum") return "featured";
  if (achievement.tier === "gold" && cardOf(game, achievement.id) !== null) return "shelf";
  return null;
}

/** Featured first, each part capped. */
function arrange(items: readonly ShowcaseItem[]): ShowcaseItem[] {
  return [...items.filter((s) => s.featured).slice(0, FEATURED_MAX), ...items.filter((s) => !s.featured).slice(0, SHELF_MAX)];
}

export function resolveShowcase(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  rows: readonly ShowcaseRow[],
  cardOf: CardOf = noCards,
): ShowcaseItem[] {
  const earned = earnedForShowcase(games, progressBySlug, cardOf);

  if (rows.length === 0) {
    const featured = earned.filter(({ game, achievement }) => showcasePart(game, achievement, cardOf) === "featured").slice(0, 1);
    const shelf = earned.filter(({ game, achievement }) => showcasePart(game, achievement, cardOf) === "shelf");
    return arrange([...featured.map((item) => ({ ...item, featured: true })), ...shelf.map((item) => ({ ...item, featured: false }))]);
  }

  const byId = new Map<string, { game: Game; achievement: Achievement }>();
  for (const game of games) for (const achievement of game.achievements ?? []) byId.set(achievement.id, { game, achievement });
  const earnedByGame = new Map(games.map((game) => [game.slug, earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS)]));

  const shown: ShowcaseItem[] = [];
  const seen = new Set<string>();
  for (const row of [...rows].sort((a, b) => a.position - b.position)) {
    const found = byId.get(row.achievement_id);
    if (!found || found.achievement.retired) continue;
    const earnedHere = earnedByGame.get(found.game.slug)!;
    const ladder = "count" in found.achievement.when ? found.achievement.when.ladder : undefined;
    // A ladder step stands for its ladder: show whichever step is earned now.
    const achievement = ladder
      ? earnedHere.find((a) => "count" in a.when && a.when.ladder === ladder)
      : earnedHere.find((a) => a.id === found.achievement.id);
    if (!achievement || seen.has(achievement.id)) continue;
    const part = showcasePart(found.game, achievement, cardOf);
    if (!part) continue;
    seen.add(achievement.id);
    shown.push({ game: found.game, achievement, featured: part === "featured" });
  }
  return arrange(shown);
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
  /** The achievement's custom card: set on every shelf item. */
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
 * Every achievement a player can put in their showcase: what they've earned
 * (highest ladder steps only) that has a part: platinums and golds with a card.
 * Best first: platinums, then golds, each in game order.
 */
export function earnedForShowcase(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  cardOf: CardOf = noCards,
): EarnedAchievement[] {
  const earned = games.flatMap((game) =>
    earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS)
      .filter((achievement) => showcasePart(game, achievement, cardOf) !== null)
      .map((achievement) => ({ game, achievement })),
  );
  return [...earned.filter((e) => e.achievement.tier === "platinum"), ...earned.filter((e) => e.achievement.tier !== "platinum")];
}

/**
 * Checks a chosen showcase before it's saved (the database doesn't know the
 * game data): no repeats, only what the player has earned, platinums featured
 * (up to 4) and golds with a card on the shelf (up to 32). Returns it
 * featured-first, as the table wants.
 */
export function checkShowcaseChoice(
  games: readonly Game[],
  progressBySlug: ReadonlyMap<string, ProgressMap>,
  choice: unknown,
  cardOf: CardOf = noCards,
): { ok: true; items: ShowcaseChoice } | { ok: false; error: string } {
  const parsed = showcaseChoiceSchema.safeParse(choice);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "That showcase isn't valid." };
  const items = parsed.data;
  if (new Set(items.map((i) => i.id)).size !== items.length) return { ok: false, error: "An achievement is in your showcase twice." };
  const featured = items.filter((i) => i.featured);
  if (featured.length > FEATURED_MAX) return { ok: false, error: `Up to ${FEATURED_MAX} featured achievements.` };
  if (items.length - featured.length > SHELF_MAX) return { ok: false, error: `Up to ${SHELF_MAX} achievements on the shelf.` };
  const earned = new Map(
    games.flatMap((game) => earnedAchievements(game, progressBySlug.get(game.slug) ?? EMPTY_PROGRESS).map((achievement) => [achievement.id, { game, achievement }] as const)),
  );
  if (items.some((i) => !earned.has(i.id))) return { ok: false, error: "Your showcase has an achievement you haven't earned (yet). Reload and try again." };
  for (const item of items) {
    const { game, achievement } = earned.get(item.id)!;
    const part = showcasePart(game, achievement, cardOf);
    if (item.featured && part !== "featured") return { ok: false, error: "Only platinum achievements can be featured." };
    if (!item.featured && part !== "shelf") {
      return { ok: false, error: achievement.tier === "gold" ? `"${achievement.name}" has no card yet, so it can't go on the shelf.` : "Only gold achievements go on the shelf." };
    }
  }
  return { ok: true, items: [...featured, ...items.filter((i) => !i.featured)] };
}
