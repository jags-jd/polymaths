import { entryProgress, isComplete, type ProgressMap } from "@/lib/games/progress";
import type { Entry, Game, Section } from "@/lib/games/schema";

/**
 * Spoilers and in-game search — docs/spec.md ("Spoilers", "Search in game").
 * One rule everywhere (CLAUDE.md, "Spoilers"): a spoiler entry stays hidden
 * until the viewer reveals it or has completed it.
 */

/** Whether an entry is marked as a spoiler, directly or through its section. */
export function isSpoiler(section: Section | null, entry: Entry): boolean {
  return Boolean(section?.spoiler || entry.spoiler);
}

/** Whether a game has any spoiler entry (sections, extras), so the "Reveal all spoilers" switch is worth showing. */
export function hasSpoilers(game: Game): boolean {
  return game.sections.some((s) => [...s.entries, ...(s.extras ?? []).flatMap((g) => g.entries)].some((e) => isSpoiler(s, e)));
}

/** Whether an entry's name (and everything in it) must stay blurred. */
export function isEntryHidden(section: Section | null, entry: Entry, progress: ProgressMap, isRevealed: (entryId: string) => boolean): boolean {
  return isSpoiler(section, entry) && !isRevealed(entry.id) && !isComplete(entryProgress(entry, progress));
}

export type SearchResult = {
  entry: Entry;
  section: Section | null;
  /** The trackable label that matched, or null when the entry's name did. */
  matched: string | null;
};

export const SEARCH_MIN_LENGTH = 2;
export const SEARCH_LIMIT = 12;

function normalize(s: string): string {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/**
 * Entries whose name, or one of whose trackable labels, contains the query.
 * Hidden spoilers never match, so a search can't leak a blurred name.
 * Name matches come first, then label matches, each in game order.
 */
export function searchGame(game: Game, query: string, progress: ProgressMap, isRevealed: (entryId: string) => boolean): SearchResult[] {
  const q = normalize(query);
  if (q.length < SEARCH_MIN_LENGTH) return [];

  const byName: SearchResult[] = [];
  const byLabel: SearchResult[] = [];
  const consider = (section: Section | null, entry: Entry) => {
    if (entry.retired || isEntryHidden(section, entry, progress, isRevealed)) return;
    if (normalize(entry.name).includes(q)) {
      byName.push({ entry, section, matched: null });
      return;
    }
    const label = entry.trackables.find((t) => !t.retired && normalize(t.label).includes(q))?.label;
    if (label) byLabel.push({ entry, section, matched: label });
  };

  for (const section of game.sections) {
    for (const entry of section.entries) consider(section, entry);
    for (const group of section.extras ?? []) for (const entry of group.entries) consider(section, entry);
  }
  for (const entry of game.goals ?? []) consider(null, entry);
  return [...byName, ...byLabel].slice(0, SEARCH_LIMIT);
}

export type EntryRun = { group: string | undefined; entries: Entry[]; hidden: boolean };

/**
 * Splits a section's entries into runs of the same `Entry.group`, keeping data
 * order. A grouped run whose entries are all hidden is `hidden` (its name can
 * be the spoiler: a secret region), and neighbouring hidden runs merge into
 * one, so the page doesn't show how many secret groups there are.
 */
export function entryRuns(entries: readonly Entry[], isHidden: (entry: Entry) => boolean): EntryRun[] {
  const runs: EntryRun[] = [];
  for (const entry of entries) {
    const last = runs.at(-1);
    if (last && last.group === entry.group) last.entries.push(entry);
    else runs.push({ group: entry.group, entries: [entry], hidden: false });
  }
  const merged: EntryRun[] = [];
  for (const run of runs) {
    run.hidden = run.group !== undefined && run.entries.every(isHidden);
    const last = merged.at(-1);
    if (run.hidden && last?.hidden) last.entries.push(...run.entries);
    else merged.push(run);
  }
  return merged;
}
