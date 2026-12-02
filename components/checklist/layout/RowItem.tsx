"use client";

import { Check, EyeOff } from "lucide-react";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { useChecklistUi } from "@/components/checklist/ChecklistUiProvider";
import { TICK_POP, TickWord, useTickFeedback } from "@/components/checklist/layout/TickFeedback";
import { FOCUS } from "@/components/checklist/layout/Trackables";
import type { Check as CheckTrackable, Entry, Section } from "@/lib/games/schema";
import { isEntryHidden } from "@/lib/games/visibility";
import { cn } from "@/lib/utils";

/**
 * One entry in a `rows` section that has a single check (a mission, a side
 * quest, a boss fight): a tile with a tick box, the name and its note. The
 * whole tile is the button. A finished row steps back (muted name, quiet
 * border) so what's left stands out; the filled box is its one bright mark.
 * A hidden spoiler shows an eye where the box would be and a "Spoiler" label:
 * tapping it reveals, it doesn't tick, and the name isn't in the page at all,
 * so nothing leaks to search or screen readers.
 */

/** The entry's only live trackable, if it is a check; otherwise the entry needs a card. */
export function singleCheck(entry: Entry): CheckTrackable | null {
  const live = entry.trackables.filter((t) => !t.retired);
  return live.length === 1 && live[0]!.kind === "check" ? live[0]! : null;
}

export function RowItem({ entry, check, section }: { entry: Entry; check: CheckTrackable; section: Section }) {
  const { progress, toggleCheck } = useChecklist();
  const { isRevealed, reveal, highlighted } = useChecklistUi();
  const { ticked, fire } = useTickFeedback();
  const done = (progress.get(check.id) ?? 0) >= 1;
  const hidden = isEntryHidden(section, entry, progress, isRevealed);
  const tile = cn(
    FOCUS,
    "relative flex min-h-14 w-full scroll-mt-36 items-start gap-3 overflow-hidden rounded-[calc(var(--radius-card)*0.75)] border px-4 py-3 text-left transition-[background-color,border-color] duration-200 motion-safe:active:scale-[0.99]",
    done ? "border-(--done-border)/25 bg-(--done-bg)" : "border-(--border) bg-(--surface) hover:border-(--accent)",
    highlighted === entry.id && "ring-4 ring-(--accent)/40",
  );

  if (hidden) {
    return (
      <button id={entry.id} type="button" onClick={() => reveal(entry.id)} aria-label="Hidden spoiler. Reveal it" className={cn(tile, "items-center text-(--muted)")}>
        <EyeOff aria-hidden="true" className="size-5 shrink-0" />
        <span aria-hidden="true" className="h-3 flex-1 rounded-full bg-(--surface-2)" />
        <span className="shrink-0 rounded-(--radius-control) border border-(--border) px-2.5 py-0.5 text-xs font-bold">Spoiler</span>
      </button>
    );
  }

  const noteId = `${entry.id}-note`;
  return (
    <button
      id={entry.id}
      type="button"
      aria-pressed={done}
      aria-label={`${entry.name}: ${check.label}`}
      aria-describedby={entry.note ? noteId : undefined}
      onClick={() => {
        if (!done) fire();
        toggleCheck(check);
      }}
      className={tile}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-(--radius-box) border-2 transition-colors duration-150",
          done ? "border-(--accent) bg-(--accent) text-(--on-accent)" : "border-(--muted)/60",
          ticked && TICK_POP,
        )}
      >
        <Check className={cn("size-3.5 transition-transform duration-150", done ? "scale-100" : "scale-0")} strokeWidth={3.5} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={cn("text-[15px] leading-snug text-balance [font-weight:var(--name-weight)] transition-colors duration-200", done && "text-(--muted)")}>{entry.name}</span>
        {entry.note && (
          <span id={noteId} className="text-xs leading-snug text-(--muted)">
            {entry.note}
          </span>
        )}
      </span>
      <TickWord show={ticked} />
    </button>
  );
}
