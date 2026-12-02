"use client";

import { Search, X } from "lucide-react";
import { createContext, use, useId, useState, type ReactNode } from "react";

/**
 * Home game search — docs/spec.md ("Home", "Game search"): filters the
 * supported games by title as you type. The cards stay server-rendered; these
 * client pieces only show or hide them, so no game data is sent to the browser.
 *
 * <GameSearch> holds the query and renders the box; <GameSearchSection> hides
 * a section with no matching title; <GameSearchItem> hides one card;
 * <GameSearchEmpty> says so when nothing matches anywhere.
 */

type Ctx = { query: string };
const Context = createContext<Ctx>({ query: "" });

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

export function GameSearch({ titles, children }: { titles: string[]; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const count = titles.filter((t) => titleMatches(t, query)).length;
  const searching = normalizeTitle(query) !== "";

  return (
    <Context value={{ query }}>
      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold">
          Find a game
        </label>
        <div className="flex h-11 items-center gap-2 rounded-lg border bg-background px-3 focus-within:ring-3 focus-within:ring-ring/50">
          <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder="Search by title"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="rounded-full p-1 text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <X className="size-4" />
            </button>
          )}
        </div>
        <p aria-live="polite" className="sr-only">
          {searching ? `${count} ${count === 1 ? "game" : "games"} found` : ""}
        </p>
      </div>
      {children}
    </Context>
  );
}

export function GameSearchSection({ titles, children }: { titles: string[]; children: ReactNode }) {
  const { query } = use(Context);
  return titles.some((t) => titleMatches(t, query)) ? children : null;
}

export function GameSearchItem({ title, children }: { title: string; children: ReactNode }) {
  const { query } = use(Context);
  return titleMatches(title, query) ? children : null;
}

export function GameSearchEmpty({ titles }: { titles: string[] }) {
  const { query } = use(Context);
  if (titles.some((t) => titleMatches(t, query))) return null;
  return <p className="text-muted-foreground">No game matches “{query.trim()}”.</p>;
}
