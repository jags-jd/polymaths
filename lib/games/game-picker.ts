import { titleMatches } from "@/lib/games/title-search";

/**
 * The list behind the dev tools' game picker (components/dev/GamePicker.tsx):
 * searching, filtering and stepping through games. Client-safe, no game data.
 */

export type PickerGame = {
  slug: string;
  title: string;
  /** Short state shown beside the title, e.g. "No cover" or "3 / 7". */
  note?: string;
  /** Still needs this tool's image. */
  missing: boolean;
  /** Has edits that aren't saved yet. */
  unsaved: boolean;
};

export type PickerFilter = "all" | "missing" | "unsaved";

/** Alphabetical, so a game is where you expect it however many there are. */
export function sortGames(games: readonly PickerGame[]): PickerGame[] {
  return [...games].sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }));
}

export function filterGames(games: readonly PickerGame[], filter: PickerFilter, query = ""): PickerGame[] {
  return games.filter((g) => (filter === "all" || g[filter]) && titleMatches(g.title, query));
}

/**
 * The next (1) or previous (-1) game that passes the filter, or null at the
 * end. Steps from the current game's place in the full list, so it still works
 * when the current game has just left the filter (its image was saved).
 */
export function stepGame(sorted: readonly PickerGame[], filter: PickerFilter, slug: string, direction: 1 | -1): PickerGame | null {
  const at = sorted.findIndex((g) => g.slug === slug);
  if (at === -1) return null;
  const side = direction === 1 ? sorted.slice(at + 1) : sorted.slice(0, at).reverse();
  return filterGames(side, filter)[0] ?? null;
}
