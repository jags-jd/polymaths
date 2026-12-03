"use client";

import { createContext, use, useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import type { Entry, Section } from "@/lib/games/schema";
import { isEntryHidden } from "@/lib/games/visibility";

/**
 * Page-level view state that isn't progress: which spoilers are revealed,
 * the per-game "reveal all spoilers" and "hide done" switches (remembered per
 * game in localStorage for v1), and the entry a search result just jumped to.
 */

type ChecklistUi = {
  revealAll: boolean;
  setRevealAll: (on: boolean) => void;
  /** Hide finished entries; a finished group collapses to one line. */
  hideDone: boolean;
  setHideDone: (on: boolean) => void;
  isRevealed: (entryId: string) => boolean;
  /**
   * Whether a spoiler entry stays blurred: not revealed and not completed by
   * the **viewer** (never the owner of a read-only list). Use this, not
   * isEntryHidden, so every view applies the same rule.
   */
  isHidden: (section: Section | null, entry: Entry) => boolean;
  reveal: (entryId: string) => void;
  /** The entry to highlight after a search jump, or null. */
  highlighted: string | null;
  /** The latest search jump: which entry, and the trackable label that matched (null for a name match). */
  lastJump: Jump | null;
  jumpTo: (entryId: string, matched?: string | null) => void;
};

/** `seq` makes every jump distinct, so jumping to the same card twice still flips it. */
export type Jump = { entryId: string; matched: string | null; seq: number };

const Context = createContext<ChecklistUi | null>(null);

export function useChecklistUi(): ChecklistUi {
  const value = use(Context);
  if (!value) throw new Error("useChecklistUi must be used inside <ChecklistUiProvider>");
  return value;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false; // storage blocked (private mode): spoilers stay hidden, done stays shown
  }
}

function writeFlag(key: string, on: boolean) {
  try {
    if (on) window.localStorage.setItem(key, "1");
    else window.localStorage.removeItem(key);
  } catch {
    // Not remembered, but the switch still works for this visit via state below.
  }
  listeners.forEach((l) => l());
}

/** A per-game on/off switch remembered in localStorage. Off on the server and first render, so nothing flashes. */
function useStoredFlag(key: string): [boolean, (on: boolean) => void] {
  const stored = useSyncExternalStore(subscribe, () => readFlag(key), () => false);
  const [override, setOverride] = useState<boolean | null>(null);
  const set = useCallback(
    (on: boolean) => {
      setOverride(on);
      writeFlag(key, on);
    },
    [key],
  );
  return [override ?? stored, set];
}

export function ChecklistUiProvider({ gameSlug, children }: { gameSlug: string; children: ReactNode }) {
  const { spoilerProgress } = useChecklist();
  const [revealAll, setRevealAll] = useStoredFlag(`pm-reveal-${gameSlug}`);
  const [hideDone, setHideDone] = useStoredFlag(`pm-hide-done-${gameSlug}`);

  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [lastJump, setLastJump] = useState<Jump | null>(null);

  const jumpTo = useCallback((entryId: string, matched: string | null = null) => {
    setHighlighted(entryId);
    setLastJump((prev) => ({ entryId, matched, seq: (prev?.seq ?? 0) + 1 }));
    document.getElementById(entryId)?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => setHighlighted((current) => (current === entryId ? null : current)), 2400);
  }, []);

  const value = useMemo<ChecklistUi>(() => {
    const isRevealed = (id: string) => revealAll || revealed.has(id);
    return {
      revealAll,
      setRevealAll,
      hideDone,
      setHideDone,
      isRevealed,
      isHidden: (section, entry) => isEntryHidden(section, entry, spoilerProgress, isRevealed),
      reveal: (id) => setRevealed((prev) => new Set(prev).add(id)),
      highlighted,
      lastJump,
      jumpTo,
    };
  }, [revealAll, setRevealAll, hideDone, setHideDone, revealed, spoilerProgress, highlighted, lastJump, jumpTo]);

  return <Context value={value}>{children}</Context>;
}
