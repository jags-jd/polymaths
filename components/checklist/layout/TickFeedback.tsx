"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { TICK_WORDS } from "@/lib/themes/tokens";

/**
 * Tick feedback for rows and tiles (docs/themes.md, "Tick feedback"): when a
 * player ticks something, the box pops and, in games that have one, a word
 * ("Felled") flashes across the tile. It only follows a click, never page load,
 * and both animations are motion-safe.
 */

const DURATION_MS = 1200;

/** `ticked` is true for a moment after `fire()`; call `fire()` only when ticking on. */
export function useTickFeedback(): { ticked: boolean; fire: () => void } {
  const { mode } = useChecklist();
  const [ticked, setTicked] = useState(false);
  const timer = useRef<number | null>(null);
  const fire = useCallback(() => {
    // Another player's list can't be ticked, so nothing celebrates.
    if (mode === "view") return;
    if (timer.current) window.clearTimeout(timer.current);
    setTicked(true);
    timer.current = window.setTimeout(() => setTicked(false), DURATION_MS);
  }, [mode]);
  useEffect(() => () => void (timer.current && window.clearTimeout(timer.current)), []);
  return { ticked, fire };
}

/** Class for the tick box while `ticked`. */
export const TICK_POP = "motion-safe:animate-[pm-tick-pop_320ms_cubic-bezier(0.16,1,0.3,1)]";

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
