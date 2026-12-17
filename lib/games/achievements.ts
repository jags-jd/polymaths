import { autoGoalValue, entryProgress, gameProgress, goalProgress, isComplete, isGoalDone, isPipDone, trackableProgress, type ProgressMap } from "@/lib/games/progress";
import { ACHIEVEMENT_TIERS, type Achievement, type AchievementTier, type Entry, type Game, type Section, type Trackable } from "@/lib/games/schema";
import { isEntryHidden, isSpoiler } from "@/lib/games/visibility";

/**
 * Profile achievements — docs/decisions/2026-12-03-profile-achievements.md.
 * Pure functions over a game and a player's progress: an achievement is
 * earned or not, never saved. Anything that shows achievements goes through
 * here (like `isGoalDone` for goals), never through progress rows directly.
 */

/**
 * The tiers players see (Jan, 2026-12-17): only gold and platinum. Bronze and
 * silver stay in the game data, hidden, not deleted: they're never earned into
 * a showcase and don't count towards "every achievement".
 * docs/decisions/2026-12-17-gold-and-platinum-only.md
 */
export const SHOWN_TIERS: readonly AchievementTier[] = ["gold", "platinum"];

export function isShownAchievement(achievement: Achievement): boolean {
  return !achievement.retired && SHOWN_TIERS.includes(achievement.tier);
}

/** What a `done` condition points at: an entry, or one trackable in it. */
export type DoneTarget = { section: Section | null; entry: Entry; trackable: Trackable | null };

/** Finds an entry or trackable ID among sections, extras and goals. */
export function findDoneTarget(game: Game, targetId: string): DoneTarget | null {
  const look = (entry: Entry, section: Section | null): DoneTarget | null => {
    if (entry.id === targetId) return { section, entry, trackable: null };
    const trackable = entry.trackables.find((t) => t.id === targetId);
    return trackable ? { section, entry, trackable } : null;
  };
  for (const section of game.sections) {
    for (const entry of [...section.entries, ...(section.extras ?? []).flatMap((g) => g.entries)]) {
      const hit = look(entry, section);
      if (hit) return hit;
    }
  }
  for (const entry of game.goals ?? []) {
    const hit = look(entry, null);
    if (hit) return hit;
  }
  return null;
}

/** The entries a `reached` condition covers: a section, or one `Entry.group` of it. */
export function reachedEntries(game: Game, reached: { section: string; group?: string }): { section: Section; entries: Entry[] } | null {
  const section = game.sections.find((s) => s.id === reached.section);
  if (!section) return null;
  const entries = reached.group === undefined ? [...section.entries, ...(section.extras ?? []).flatMap((g) => g.entries)] : section.entries.filter((e) => e.group === reached.group);
  return { section, entries };
}

/** Any tick at all in an entry: a check, one pip, or a meter above 0. */
function hasAnyProgress(entry: Entry, progress: ProgressMap): boolean {
  return entry.trackables.some((t) => {
    if (t.retired) return false;
    if (t.kind === "pips") return Array.from({ length: t.count }, (_, i) => isPipDone(t, i + 1, progress)).some(Boolean);
    return (progress.get(t.id) ?? 0) >= 1;
  });
}

/** How far an achievement has got: `done` of `target` (a single thing is 0 or 1 of 1). */
export function achievementValue(game: Game, achievement: Achievement, progress: ProgressMap): { done: number; target: number } {
  const when = achievement.when;
  if ("done" in when) {
    const t = findDoneTarget(game, when.done);
    if (!t) return { done: 0, target: 1 };
    let complete: boolean;
    if (t.section === null) {
      // Whole-game goals: automatic ones are worked out, never read.
      complete = t.trackable
        ? t.trackable.kind === "check"
          ? isGoalDone(game, t.trackable, progress)
          : isComplete(trackableProgress(t.trackable, progress))
        : isComplete(goalProgress(game, t.entry, progress));
    } else {
      complete = isComplete(t.trackable ? trackableProgress(t.trackable, progress) : entryProgress(t.entry, progress));
    }
    return { done: complete ? 1 : 0, target: 1 };
  }
  if ("count" in when) {
    const { done } = autoGoalValue(game, { ...when.count, unit: "-" }, progress);
    return { done: Math.min(done, when.atLeast), target: when.atLeast };
  }
  if ("reached" in when) {
    const area = reachedEntries(game, when.reached);
    const any = area?.entries.some((e) => !e.retired && hasAnyProgress(e, progress)) ?? false;
    return { done: any ? 1 : 0, target: 1 };
  }
  if ("all" in when) {
    const others = otherAchievements(game);
    return { done: others.filter((a) => isAchievementEarned(game, a, progress)).length, target: others.length };
  }
  return { done: isComplete(gameProgress(game, progress)) ? 1 : 0, target: 1 };
}

/** What an `all` achievement needs: every shown achievement that isn't platinum (so never itself). */
export function otherAchievements(game: Game): Achievement[] {
  return (game.achievements ?? []).filter((a) => isShownAchievement(a) && a.tier !== "platinum");
}

export function isAchievementEarned(game: Game, achievement: Achievement, progress: ProgressMap): boolean {
  if (achievement.retired) return false;
  const { done, target } = achievementValue(game, achievement, progress);
  return done >= target;
}

/**
 * Whether an achievement gives away a spoiler: its entry is one, its area is
 * a spoiler section (or every entry in it is), or it counts inside a spoiler
 * section. 100% and `all` never are.
 */
export function isAchievementSpoiler(game: Game, achievement: Achievement): boolean {
  const when = achievement.when;
  if ("done" in when) {
    const t = findDoneTarget(game, when.done);
    return t ? isSpoiler(t.section, t.entry) : false;
  }
  if ("reached" in when) {
    const area = reachedEntries(game, when.reached);
    if (!area) return false;
    return Boolean(area.section.spoiler) || (area.entries.length > 0 && area.entries.every((e) => isSpoiler(area.section, e)));
  }
  if ("count" in when) {
    const section = when.count.section ? game.sections.find((s) => s.id === when.count.section) : undefined;
    return Boolean(section?.spoiler);
  }
  return false;
}

/**
 * Whether a viewer must see this achievement blurred: it's a spoiler and the
 * viewer (never the owner) hasn't earned it themselves or revealed it.
 * `isRevealed` is about this achievement's card (profile "tap to reveal").
 */
export function isAchievementHidden(game: Game, achievement: Achievement, viewerProgress: ProgressMap, isRevealed: boolean): boolean {
  if (isRevealed || !isAchievementSpoiler(game, achievement)) return false;
  const when = achievement.when;
  // A spoiler entry the viewer has completed (or revealed in the checklist) is no secret to them.
  if ("done" in when) {
    const t = findDoneTarget(game, when.done);
    if (t && !isEntryHidden(t.section, t.entry, viewerProgress, () => false)) return false;
  }
  return !isAchievementEarned(game, achievement, viewerProgress);
}

/**
 * The achievements a player has earned in one game, in data order, keeping
 * only the highest earned step of each ladder. Hidden tiers are left out
 * (SHOWN_TIERS), so a ladder shows nothing until its gold step.
 */
export function earnedAchievements(game: Game, progress: ProgressMap): Achievement[] {
  const earned = (game.achievements ?? []).filter((a) => isShownAchievement(a) && isAchievementEarned(game, a, progress));
  const best = new Map<string, Achievement>();
  for (const a of earned) {
    if (!("count" in a.when) || !a.when.ladder) continue;
    const current = best.get(a.when.ladder);
    if (!current || ("count" in current.when && a.when.atLeast > current.when.atLeast)) best.set(a.when.ladder, a);
  }
  return earned.filter((a) => !("count" in a.when) || !a.when.ladder || best.get(a.when.ladder) === a);
}

export function tierRank(tier: AchievementTier): number {
  return ACHIEVEMENT_TIERS.indexOf(tier);
}

export type EarnedAchievement = { game: Game; achievement: Achievement };

/**
 * The default showcase when a player hasn't chosen: their best achievements
 * across games, highest tier first, then each game's own order (lists are
 * hardest first), games in the order given. The first is featured.
 */
export function defaultShowcase(earned: readonly EarnedAchievement[], limit = 12): EarnedAchievement[] {
  return earned
    .map((item, index) => ({ item, index }))
    .sort((a, b) => tierRank(b.item.achievement.tier) - tierRank(a.item.achievement.tier) || a.index - b.index)
    .slice(0, limit)
    .map(({ item }) => item);
}

/** How high a count achievement could go: the matched trackables (or units). For data:validate. */
export function countMatchTotal(game: Game, achievement: Achievement): number {
  if (!("count" in achievement.when)) return 0;
  return autoGoalValue(game, { ...achievement.when.count, unit: "-" }, new Map()).total;
}
