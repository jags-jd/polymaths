import type { z } from "zod";

import { countMatchTotal, findDoneTarget, otherAchievements, reachedEntries, type DoneTarget } from "@/lib/games/achievements";
import { cardArtProblems } from "@/lib/games/cards";
import { coverCropSchema } from "@/lib/games/cover";
import { heroCropsSchema } from "@/lib/games/hero";
import { autoGoalValue } from "@/lib/games/progress";
import { ACHIEVEMENT_TIERS, artManifestSchema, collectIds, gameSchema, type ArtManifest, type Entry, type Game } from "@/lib/games/schema";

/**
 * Checks behind `pnpm data:validate` — see docs/data-model.md ("Where it lives").
 * Pure apart from `fileExists`, so it's unit-testable without touching disk.
 */

export type RegistryInput = readonly { game: unknown; art: unknown; cover?: unknown }[];

/** Returns a list of human-readable problems; empty means valid. */
export function validateRegistry(registry: RegistryInput, fileExists: (publicPath: string) => boolean): string[] {
  const problems: string[] = [];
  const slugs = new Set<string>();
  const prefixes = new Set<string>();
  const idOwner = new Map<string, string>();

  registry.forEach((raw, i) => {
    const gameResult = gameSchema.safeParse(raw.game);
    const label = gameResult.success ? gameResult.data.slug : `registry[${i}]`;
    if (!gameResult.success) {
      problems.push(...formatIssues(label, gameResult.error));
      return;
    }
    const game = gameResult.data;

    if (slugs.has(game.slug)) problems.push(`${label}: slug "${game.slug}" is used by another game`);
    slugs.add(game.slug);
    if (prefixes.has(game.idPrefix)) problems.push(`${label}: idPrefix "${game.idPrefix}" is used by another game`);
    prefixes.add(game.idPrefix);

    for (const { id } of collectIds(game)) {
      const owner = idOwner.get(id);
      if (owner && owner !== game.slug) problems.push(`${label}: ID "${id}" is also used by ${owner}`);
      idOwner.set(id, game.slug);
    }

    // Entry groups are runs: a group that comes back later would split into two headings.
    for (const section of game.sections) {
      const seen = new Set<string>();
      let current: string | undefined;
      for (const entry of section.entries) {
        if (entry.group !== current && entry.group !== undefined && seen.has(entry.group)) {
          problems.push(`${label}: section "${section.id}" has group "${entry.group}" in two places; keep its entries together`);
        }
        if (entry.group !== undefined) seen.add(entry.group);
        current = entry.group;
      }
    }

    // An automatic goal that matches nothing could never tick.
    for (const entry of game.goals ?? []) {
      for (const t of entry.trackables) {
        if (t.kind === "check" && t.auto && autoGoalValue(game, t.auto, new Map()).total === 0) {
          problems.push(`${label}: goal "${t.id}" ticks automatically but its condition matches nothing`);
        }
      }
    }

    problems.push(...achievementProblems(game).map((p) => `${label}: ${p}`));

    const artResult = artManifestSchema.safeParse(raw.art);
    if (!artResult.success) {
      problems.push(...formatIssues(`${label} art`, artResult.error));
      return;
    }
    const art = artResult.data;
    for (const entry of allEntries(game)) {
      if (entry.image && !(entry.image in art)) {
        problems.push(`${label}: entry "${entry.id}" uses image "${entry.image}", which isn't in art.ts`);
      }
    }
    for (const [key, item] of Object.entries(art)) {
      const path = `games/${game.slug}/${item.file}`;
      if (!fileExists(path)) problems.push(`${label} art: "${key}" points to public/${path}, which doesn't exist`);
    }
    problems.push(...cardArtProblems(game, art).map((p) => `${label} art: ${p}`));

    // cover.json (the crop tool's output) only makes sense with a cover to crop.
    if (raw.cover !== undefined) {
      const coverResult = coverCropSchema.safeParse(raw.cover);
      if (!coverResult.success) problems.push(...formatIssues(`${label} cover.json`, coverResult.error));
      if (!("cover" in art)) problems.push(`${label}: cover.json crops a cover, but art.ts has no "cover" entry`);
    }
  });

  return problems;
}

/**
 * `data/heroes.json` (the hero tool's output): each line frames a registered
 * game's platinum hero image, so the game needs a `hero` entry in its art.ts.
 */
export function heroCropProblems(heroes: unknown, registry: readonly { game: { slug: string }; art: ArtManifest }[]): string[] {
  const parsed = heroCropsSchema.safeParse(heroes);
  if (!parsed.success) return formatIssues("data/heroes.json", parsed.error);
  const problems: string[] = [];
  for (const slug of Object.keys(parsed.data)) {
    const entry = registry.find((e) => e.game.slug === slug);
    if (!entry) problems.push(`data/heroes.json: "${slug}" isn't a registered game`);
    else if (!entry.art.hero) problems.push(`data/heroes.json: ${slug} is framed, but its art.ts has no "hero" entry`);
  }
  return problems;
}

/** `data/trophies/art.ts`: one image per tier, each in public/trophies/. */
export function trophyArtProblems(art: unknown, fileExists: (publicPath: string) => boolean): string[] {
  const parsed = artManifestSchema.safeParse(art);
  if (!parsed.success) return formatIssues("trophy art", parsed.error);
  const problems: string[] = [];
  for (const tier of ACHIEVEMENT_TIERS) {
    const item = parsed.data[tier];
    if (!item) problems.push(`trophy art: no "${tier}" trophy`);
    else if (!fileExists(`trophies/${item.file}`)) problems.push(`trophy art: "${tier}" points to public/trophies/${item.file}, which doesn't exist`);
  }
  return problems;
}

/**
 * Achievements must point at real things and be reachable
 * (docs/decisions/2026-12-03-profile-achievements.md, "Consequences").
 */
export function achievementProblems(game: Game): string[] {
  const problems: string[] = [];
  const ladders = new Map<string, { spec: string; steps: Set<number> }>();
  for (const a of game.achievements ?? []) {
    const at = `achievement "${a.id}"`;
    const when = a.when;
    if ("done" in when) {
      const target = findDoneTarget(game, when.done);
      if (!target) problems.push(`${at} points at "${when.done}", which isn't an entry or trackable`);
      else if (target.entry.retired || target.trackable?.retired) problems.push(`${at} points at retired "${when.done}"`);
      else if (a.tier === "platinum" && !isTrophy(target)) problems.push(`${at} is platinum, but "${when.done}" isn't a trophy check (icon "trophy")`);
    } else if ("all" in when) {
      if (otherAchievements(game).length === 0) problems.push(`${at} needs every other achievement, but there are none`);
    } else if ("reached" in when) {
      const area = reachedEntries(game, when.reached);
      if (!area) problems.push(`${at} reaches section "${when.reached.section}", which doesn't exist`);
      else if (area.entries.length === 0) problems.push(`${at} reaches group "${when.reached.group}", which has no entries in "${when.reached.section}"`);
    } else if ("count" in when) {
      if (when.count.section && !game.sections.some((s) => s.id === when.count.section)) {
        problems.push(`${at} counts in section "${when.count.section}", which doesn't exist`);
      }
      const total = countMatchTotal(game, a);
      if (total === 0) problems.push(`${at} counts something that matches nothing`);
      else if (when.atLeast > total) problems.push(`${at} needs ${when.atLeast}, but only ${total} can be counted`);
      if (when.ladder) {
        const spec = JSON.stringify(when.count);
        const ladder = ladders.get(when.ladder) ?? { spec, steps: new Set<number>() };
        if (ladder.spec !== spec) problems.push(`${at} is in ladder "${when.ladder}" but counts something different from its other steps`);
        if (ladder.steps.has(when.atLeast)) problems.push(`${at} repeats step ${when.atLeast} of ladder "${when.ladder}"`);
        ladder.steps.add(when.atLeast);
        ladders.set(when.ladder, ladder);
      }
    }
  }
  // `all` is platinum only where the game has no platinum trophy achievement (Jan, 2026-12-07).
  const live = (game.achievements ?? []).filter((a) => !a.retired);
  const alls = live.filter((a) => "all" in a.when);
  if (alls.length > 1) problems.push(`more than one "every achievement" achievement: ${alls.map((a) => a.id).join(", ")}`);
  if (alls.length > 0 && live.some((a) => a.tier === "platinum" && "done" in a.when)) {
    problems.push(`achievement "${alls[0].id}" (every achievement) is only for games without a platinum trophy achievement`);
  }
  return problems;
}

/** A platinum trophy: a check with the trophy icon, or an entry made of just one. */
function isTrophy(target: DoneTarget): boolean {
  const trackables = target.trackable ? [target.trackable] : target.entry.trackables;
  return trackables.length === 1 && trackables[0].kind === "check" && trackables[0].icon === "trophy";
}

function allEntries(game: Game): Entry[] {
  return [
    ...game.sections.flatMap((s) => [...s.entries, ...(s.extras ?? []).flatMap((g) => g.entries)]),
    ...(game.goals ?? []),
  ];
}

function formatIssues(label: string, error: z.ZodError): string[] {
  return error.issues.map((issue) => `${label}: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
}
