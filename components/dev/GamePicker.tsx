"use client";

import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { filterGames, sortGames, stepGame, type PickerFilter, type PickerGame } from "@/lib/games/game-picker";
import { cn } from "@/lib/utils";

/**
 * Choosing a game in the dev tools, built for a very long list (Jan,
 * 2026-12-17): one bar with the current game, which opens a searchable list
 * you can narrow to the games still missing an image or with unsaved edits.
 * The arrows step through whatever the filter leaves, so "Missing" + next
 * works through the gaps one by one.
 * Keyboard: type to search, ↓ / ↑ / Page keys move, Enter picks, Escape closes.
 */
export function GamePicker({
  games,
  value,
  onChange,
  missingLabel,
}: {
  games: PickerGame[];
  value: string;
  onChange: (slug: string) => void;
  /** The "missing" filter's name, e.g. "No cover". */
  missingLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PickerFilter>("all");
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const sorted = useMemo(() => sortGames(games), [games]);
  const shown = useMemo(() => filterGames(sorted, filter, query), [sorted, filter, query]);
  const current = sorted.find((g) => g.slug === value);
  const previous = stepGame(sorted, filter, value, -1);
  const next = stepGame(sorted, filter, value, 1);

  const filters: { key: PickerFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: sorted.length },
    { key: "missing", label: missingLabel, count: filterGames(sorted, "missing").length },
    { key: "unsaved", label: "Unsaved", count: filterGames(sorted, "unsaved").length },
  ];
  const filterLabel = filters.find((f) => f.key === filter)!.label;

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active, shown]);

  function openList() {
    setQuery("");
    setActive(Math.max(0, filterGames(sorted, filter).findIndex((g) => g.slug === value)));
    setOpen(true);
  }

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(game: PickerGame | undefined) {
    if (!game) return;
    onChange(game.slug);
    close();
  }

  function onSearchKey(e: React.KeyboardEvent) {
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 };
    const step = steps[e.key];
    if (step !== undefined) {
      e.preventDefault();
      setActive((i) => Math.max(0, Math.min(shown.length - 1, i + step)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(shown[active]);
    }
  }

  return (
    <div
      className="relative flex max-w-xl items-center gap-2"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Game: ${current?.title ?? "none"}. Change game`}
        onClick={() => (open ? close() : openList())}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-input px-3.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="min-w-0 flex-1 truncate font-semibold">{current?.title ?? "Choose a game"}</span>
        {current && <GameNote game={current} />}
        <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
      <Button variant="outline" size="icon-lg" className="size-11 rounded-xl" aria-label={stepLabel("Previous", previous, filter, filterLabel)} disabled={!previous} onClick={() => previous && onChange(previous.slug)}>
        <ChevronLeft />
      </Button>
      <Button variant="outline" size="icon-lg" className="size-11 rounded-xl" aria-label={stepLabel("Next", next, filter, filterLabel)} disabled={!next} onClick={() => next && onChange(next.slug)}>
        <ChevronRight />
      </Button>

      {open && (
        // Focusable, so a click on its padding doesn't count as leaving the picker.
        <div role="dialog" aria-label="Choose a game" tabIndex={-1} className="absolute inset-x-0 top-full z-40 mt-2 flex flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none">
          <div className="flex items-center gap-2 border-b px-3.5 focus-within:bg-muted/50">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-label="Search games"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={`${id}-list`}
              aria-activedescendant={shown[active] ? `${id}-${shown[active].slug}` : undefined}
              placeholder="Search games"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onSearchKey}
              className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
            />
          </div>
          <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5 border-b px-3 py-2">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                // Keeps the cursor in the search box.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setFilter(f.key);
                  setActive(0);
                }}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  filter === f.key ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
                )}
              >
                {f.label} <span className="font-normal tabular-nums">{f.count}</span>
              </button>
            ))}
          </div>
          <ul ref={listRef} id={`${id}-list`} role="listbox" aria-label="Games" className="max-h-80 overflow-y-auto overscroll-contain p-1">
            {shown.map((g, i) => (
              <li
                key={g.slug}
                id={`${id}-${g.slug}`}
                role="option"
                aria-selected={g.slug === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(g)}
                // Rows out of view aren't laid out, so a thousand games stay quick.
                className={cn(
                  "flex h-10 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-sm [contain-intrinsic-size:auto_2.5rem] [content-visibility:auto]",
                  i === active ? "bg-muted" : "hover:bg-muted/60",
                )}
              >
                <Check aria-hidden="true" className={cn("size-4 shrink-0", g.slug !== value && "invisible")} />
                <span className="min-w-0 flex-1 truncate font-medium">{g.title}</span>
                <GameNote game={g} />
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="px-4 pt-2 pb-5 text-sm text-muted-foreground">{query.trim() ? `No game matches “${query.trim()}”.` : "No games here."}</p>}
          <p aria-live="polite" className="sr-only">
            {shown.length} {shown.length === 1 ? "game" : "games"}
          </p>
        </div>
      )}
    </div>
  );
}

function GameNote({ game }: { game: PickerGame }) {
  return (
    <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
      {game.unsaved && <span className="font-semibold text-foreground">Unsaved</span>}
      {game.note && <span className="tabular-nums">{game.note}</span>}
    </span>
  );
}

function stepLabel(word: "Previous" | "Next", game: PickerGame | null, filter: PickerFilter, filterLabel: string): string {
  const which = filter === "all" ? `${word} game` : `${word} game (${filterLabel})`;
  return game ? `${which}: ${game.title}` : which;
}
