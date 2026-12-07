"use client";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { useTickFx } from "@/components/checklist/layout/TickFeedback";
import { ArtIcon, ChipIcon, hasArt } from "@/components/checklist/layout/TrackableIcon";
import { isPipDone, meterValue } from "@/lib/games/progress";
import type { Check, Meter, Pips } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

/**
 * The three trackable kinds on the shared layouts — docs/spec.md ("Ticking"):
 * a check toggles; each pip toggles on its own; tapping the Nth meter step
 * sets the value to N, and tapping the current value lowers it by one.
 * Buttons are named "<entry>: <label>" so every one is unique and readable.
 * Each tap runs the tick feel (`useTickFx`); filling the last pip of a set,
 * or a meter to the top, celebrates it (its card is the `data-fx-host`).
 */

// At least as strong as hover: the full accent, offset from the page.
export const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg)";

export function CheckChip({ entryName, trackable }: { entryName: string; trackable: Check }) {
  const { progress, toggleCheck } = useChecklist();
  const fx = useTickFx();
  const done = (progress.get(trackable.id) ?? 0) >= 1;
  return (
    <button
      type="button"
      aria-pressed={done}
      aria-label={`${entryName}: ${trackable.label}`}
      onClick={(e) => {
        if (done) fx.off(e.currentTarget);
        else fx.on(e.currentTarget);
        toggleCheck(trackable);
      }}
      className={cn(
        FOCUS,
        "inline-flex min-h-10 items-center gap-1.5 rounded-(--radius-control) border-2 px-3.5 py-1.5 text-left text-sm font-bold transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-95",
        done ? "border-(--accent) bg-(--accent) text-(--on-accent)" : "border-(--border) bg-(--surface) text-(--text) hover:border-(--accent)",
      )}
    >
      <span data-fx-icon className="inline-flex">
        <ChipIcon icon={done ? "tick" : trackable.icon} className={done ? "" : "text-(--muted)"} />
      </span>
      {trackable.label}
    </button>
  );
}

function BlockHeading({ label, done, total }: { label: string; done: number; total: number }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-xs font-bold tracking-wider text-(--muted) uppercase">{label}</span>
      <span className="text-sm font-bold tabular-nums">
        {done} / {total}
      </span>
    </div>
  );
}

/**
 * Pips and meter steps share one compact grid: 10 to a row, so a 20-step meter
 * is two tidy rows and flowers line up with the coins below. Each button is
 * 28–32px (WCAG 2.5.8 asks for at least 24px). Filling an icon grows it
 * slightly; a transition, so nothing animates on page load.
 */
const STEP_GRID = "grid grid-cols-10";
const STEP_BUTTON = cn(FOCUS, "flex aspect-square min-h-7 w-full max-w-8 items-center justify-center rounded-full");
const stepIcon = (on: boolean) => cn("transition-transform duration-150 ease-out motion-safe:group-active:scale-75", on ? "scale-100" : "motion-safe:scale-90");

/** One icon button per pip, each ticked on its own. */
export function PipRow({ entryName, trackable }: { entryName: string; trackable: Pips }) {
  const { progress, togglePip } = useChecklist();
  const fx = useTickFx();
  const pips = Array.from({ length: trackable.count }, (_, i) => i + 1);
  const done = pips.filter((n) => isPipDone(trackable, n, progress)).length;
  return (
    <div className="flex flex-col gap-1">
      <BlockHeading label={trackable.label} done={done} total={trackable.count} />
      <div className={STEP_GRID}>
        {pips.map((n) => {
          const on = isPipDone(trackable, n, progress);
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              aria-label={`${entryName}: ${trackable.label} ${n} of ${trackable.count}`}
              data-fx-set={trackable.id}
              onClick={(e) => {
                const button = e.currentTarget;
                if (on) fx.off(button);
                else {
                  fx.on(button, done);
                  if (done + 1 === trackable.count && trackable.count > 1) fx.finished(button, trackable.id);
                }
                togglePip(trackable, n);
              }}
              className={cn(STEP_BUTTON, "group")}
            >
              {hasArt(trackable.icon) ? (
                <ArtIcon icon={trackable.icon} filled={on} className={cn("size-[22px]", stepIcon(on))} />
              ) : (
                <span className={cn("flex size-6 items-center justify-center rounded-full border-2", stepIcon(on), on ? "border-(--accent) bg-(--accent) text-(--on-accent)" : "border-(--muted)/60 text-(--muted)")}>
                  <ChipIcon icon={trackable.icon} className="size-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** A meter drawn as `max` steps, like a health bar: tap the number you reached. */
export function MeterRow({ entryName, trackable }: { entryName: string; trackable: Meter }) {
  const { progress, tapMeter } = useChecklist();
  const fx = useTickFx();
  const value = meterValue(trackable, progress);
  const steps = Array.from({ length: trackable.max }, (_, i) => i + 1);
  return (
    <div className="flex flex-col gap-1">
      <BlockHeading label={trackable.label} done={value} total={trackable.max} />
      <div className={STEP_GRID}>
        {steps.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n <= value}
            aria-label={`${entryName}: ${trackable.label} ${n} of ${trackable.max}`}
            data-fx-set={trackable.id}
            onClick={(e) => {
              // Tapping above the value fills up to it; anything else lowers it.
              // Filling it to the top celebrates it like a finished set.
              const button = e.currentTarget;
              if (n > value) {
                fx.on(button, n - 1);
                if (n === trackable.max && trackable.max > 1) fx.finished(button, trackable.id);
              } else fx.off(button);
              tapMeter(trackable, n);
            }}
            className={cn(STEP_BUTTON, "group")}
          >
            {hasArt(trackable.icon) ? (
              <ArtIcon icon={trackable.icon} filled={n <= value} className={cn("size-[22px]", stepIcon(n <= value))} />
            ) : (
              <span className={cn("size-4 rounded-full border-2", stepIcon(n <= value), n <= value ? "border-(--accent) bg-(--accent)" : "border-(--muted)/60")} />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
