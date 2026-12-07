/**
 * Matching game titles as you type: the header's game search
 * (components/layout/HeaderSearch.tsx). Client-safe, no game data.
 */

/** Lowercase, accents and punctuation removed, so "pokemon" finds "Pokémon" and "yoshis" finds "Yoshi's". */
export function normalizeTitle(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Every word of the query appears in the title, in any order. An empty query matches everything. */
export function titleMatches(title: string, query: string): boolean {
  const words = normalizeTitle(query).split(" ").filter(Boolean);
  const t = normalizeTitle(title);
  return words.every((w) => t.includes(w));
}
