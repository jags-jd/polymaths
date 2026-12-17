"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { HEADER_FOCUS } from "@/components/layout/header-styles";
import { titleMatches } from "@/lib/games/title-search";
import { cn } from "@/lib/utils";

/**
 * "Find a game" in the site header (moved from the home page, Jan 2026-12-07):
 * type, and the matching games drop down as links. Enter opens the first one;
 * ↓ / ↑ move through the list; Escape closes it. On phones the box hides
 * behind a search button. Titles only: no game data is sent to the browser.
 */
export function HeaderSearch({ games }: { games: { slug: string; title: string }[] }) {
  const [query, setQuery] = useState("");
  const [phoneOpen, setPhoneOpen] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const searching = query.trim() !== "";
  const matches = searching ? games.filter((g) => titleMatches(g.title, query)) : [];

  function close() {
    setQuery("");
    setPhoneOpen(false);
  }

  function links(): HTMLAnchorElement[] {
    return [...(listRef.current?.querySelectorAll("a") ?? [])];
  }

  function onListKey(e: React.KeyboardEvent) {
    const all = links();
    const i = all.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      all[Math.min(i + 1, all.length - 1)]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (i <= 0) inputRef.current?.focus();
      else all[i - 1]?.focus();
    } else if (e.key === "Escape") {
      setQuery("");
      inputRef.current?.focus();
    }
  }

  return (
    <div
      className="flex items-center"
      onBlur={(e) => {
        // Leaving the search (box and list) closes the list.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <button
        type="button"
        aria-label="Search games"
        aria-expanded={phoneOpen}
        onClick={() => {
          setPhoneOpen(true);
          // The box only exists once open; focus it on the next frame.
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
        className={cn(HEADER_FOCUS, "grid size-9 place-items-center rounded-lg hover:bg-[color-mix(in_srgb,currentColor_12%,transparent)] sm:hidden", phoneOpen && "hidden")}
      >
        <Search className="size-[18px]" aria-hidden="true" />
      </button>

      <div
        className={cn(
          "sm:relative sm:block",
          phoneOpen ? "absolute inset-x-0 top-full z-50 block bg-[var(--header-bg,var(--background))] px-4 pb-3 shadow-md" : "hidden",
        )}
      >
        <div className="flex h-9 items-center gap-2 rounded-lg bg-[color-mix(in_srgb,currentColor_9%,transparent)] px-3 focus-within:ring-2 focus-within:ring-[var(--header-text,var(--foreground))] sm:w-64">
          <Search aria-hidden="true" className="size-4 shrink-0 opacity-70" />
          <input
            ref={inputRef}
            type="search"
            aria-label="Find a game"
            aria-controls={searching ? listId : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) {
                e.preventDefault();
                router.push(`/games/${matches[0].slug}`);
                close();
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                links()[0]?.focus();
              } else if (e.key === "Escape") {
                close();
              }
            }}
            placeholder="Search games"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-current placeholder:opacity-70 [&::-webkit-search-cancel-button]:hidden"
          />
          {(query || phoneOpen) && (
            <button type="button" onClick={close} aria-label="Clear search" className="rounded-full p-0.5 opacity-70 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current">
              <X className="size-4" />
            </button>
          )}
        </div>

        {searching && (
          <div className="absolute inset-x-4 top-full z-50 mt-1.5 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg sm:inset-x-0">
            {matches.length > 0 ? (
              <ul id={listId} ref={listRef} aria-label="Games found" onKeyDown={onListKey} className="flex flex-col p-1">
                {matches.map((g) => (
                  <li key={g.slug}>
                    <Link
                      prefetch={true} href={`/games/${g.slug}`}
                      onClick={close}
                      className="block rounded-lg px-3 py-2 text-sm font-semibold outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3 text-sm text-muted-foreground">No game matches “{query.trim()}”.</p>
            )}
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {searching ? `${matches.length} ${matches.length === 1 ? "game" : "games"} found` : ""}
        </p>
      </div>
    </div>
  );
}
