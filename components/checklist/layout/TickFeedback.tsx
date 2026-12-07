"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { setDone, setMembers, tickOff, tickOn } from "@/components/checklist/tick-fx";
import { TICK_WORDS } from "@/lib/themes/tokens";

/**
 * Tick feedback (docs/themes.md, "Tick feedback"): the bounce, burst, sound
 * and set celebration from `tick-fx.ts`, plus, in games that have one, a word
 * ("Felled") across a row or tile. It only follows a click, never page load;
 * everything that moves is motion-safe. Only a player's own list celebrates:
 * a visitor's tap asks them to sign in, and another player's list is read-only.
 */

export type TickFx = {
  /** Ticked on. `step` = its place in a set (0 = first), for the rising pitch. */
  on: (button: HTMLElement, step?: number) => void;
  off: (button: HTMLElement) => void;
  /** The set `setId` (its buttons carry `data-fx-set`) is now complete. */
  finished: (button: HTMLElement, setId: string) => void;
};

export function useTickFx(): TickFx {
  const { mode, game } = useChecklist();
  return useMemo(() => {
    const live = mode === "edit";
    return {
      on: (button, step) => live && tickOn(button, game.slug, step),
      off: (button) => live && tickOff(button, game.slug),
      finished: (button, setId) => {
        if (!live) return;
        const { members, host } = setMembers(button, setId);
        setDone(members, host, game.slug);
      },
    };
  }, [mode, game.slug]);
}

const DURATION_MS = 1200;

/**
 * For a row or tile with one check: `toggled(button, wasDone)` runs the tick
 * feel, and `ticked` is true for a moment after ticking on (for the TickWord).
 */
export function useTickFeedback(): { ticked: boolean; toggled: (button: HTMLElement, wasDone: boolean) => void } {
  const { mode } = useChecklist();
  const fx = useTickFx();
  const [ticked, setTicked] = useState(false);
  const timer = useRef<number | null>(null);
  const toggled = useCallback(
    (button: HTMLElement, wasDone: boolean) => {
      if (wasDone) return fx.off(button);
      fx.on(button);
      if (mode !== "edit") return;
      if (timer.current) window.clearTimeout(timer.current);
      setTicked(true);
      timer.current = window.setTimeout(() => setTicked(false), DURATION_MS);
    },
    [fx, mode],
  );
  useEffect(() => () => void (timer.current && window.clearTimeout(timer.current)), []);
  return { ticked, toggled };
}

/** The game's tick word over the tile (the tile must be `relative overflow-hidden`). Decorative. */
export function TickWord({ show }: { show: boolean }) {
  const { game } = useChecklist();
  const word = TICK_WORDS[game.slug];
  if (!word || !show) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-(--done-bg)/90 font-(family-name:--font-display) text-lg font-bold tracking-[0.32em] text-(--accent) uppercase motion-safe:flex motion-safe:animate-[pm-tick-word_1200ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
    >
      {word}
    </span>
  );
}
