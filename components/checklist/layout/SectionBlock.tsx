"use client";

import { Check, EyeOff } from "lucide-react";

import { useChecklist } from "@/components/checklist/ChecklistProvider";
import { useChecklistUi } from "@/components/checklist/ChecklistUiProvider";
import { EntryCard } from "@/components/checklist/layout/EntryCard";
import { GALLERY_GRID, GalleryGroup, Tile } from "@/components/checklist/layout/GalleryGroup";
import { RowItem, singleCheck } from "@/components/checklist/layout/RowItem";
import { CheckChip } from "@/components/checklist/layout/Trackables";
import { entriesProgress, entryProgress, groupProgress, isComplete, sectionProgress, type ProgressMap } from "@/lib/games/progress";
import type { Check as CheckTrackable, Entry, EntryGroup, Section } from "@/lib/games/schema";
import { entryRuns, isEntryHidden } from "@/lib/games/visibility";
import { cn } from "@/lib/utils";

/**
 * One section: header (label, title, complete badge, bar, score), its
 * entries, then its extras groups. Entries are laid out by `section.layout`:
 * `cards` (EntryCard), `rows` (a tile per single-check entry, RowItem; any
 * other entry, like a Stellar Blade camp meter, is a card in the same grid) or `gallery` (square tiles; an entry
 * without a check falls back to a full-width card).
 * Consecutive entries sharing an `Entry.group` sit under a small sub-heading
 * that sticks below the section nav while you scroll through its entries.
 * A group whose entries are all hidden spoilers shows "Hidden" with no name or
 * score, merged with any hidden neighbours (`entryRuns`).
 * With "Hide done" on, finished entries drop out and a finished group shrinks
 * to its heading.
 */

/** Sticky sub-headings sit just below the sticky section nav (SectionNav, 60px). */
const STICKY_HEADING = "sticky top-15 z-10 -mx-1 bg-(--bg)/95 px-1 py-1.5 backdrop-blur-sm";

function Entries({ entries, section }: { entries: Entry[]; section: Section }) {
  if (section.layout === "gallery") {
    return (
      <div className={GALLERY_GRID}>
        {entries.map((e) =>
          e.trackables.some((t) => t.kind === "check" && !t.retired) ? (
            <Tile key={e.id} entry={e} section={section} />
          ) : (
            <div key={e.id} className="col-span-full">
              <EntryCard entry={e} section={section} />
            </div>
          ),
        )}
      </div>
    );
  }
  if (section.layout === "rows") {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((e) => {
          const check = singleCheck(e);
          return check ? <RowItem key={e.id} entry={e} check={check} section={section} /> : <EntryCard key={e.id} entry={e} section={section} />;
        })}
      </div>
    );
  }
  return (
    <div className="grid items-start gap-4 sm:grid-cols-[repeat(auto-fill,minmax(320px,1fr))]">
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} section={section} />
      ))}
    </div>
  );
}

const isDone = (entry: Entry, progress: ProgressMap) => isComplete(entryProgress(entry, progress));

function EntryRuns({ entries, section }: { entries: Entry[]; section: Section }) {
  const { progress } = useChecklist();
  const { isRevealed, hideDone } = useChecklistUi();
  const visible = (list: Entry[]) => (hideDone ? list.filter((e) => !isDone(e, progress)) : list);
  const runs = entryRuns(entries, (e) => isEntryHidden(section, e, progress, isRevealed));

  if (runs.length === 1 && !runs[0]!.group) {
    const shown = visible(entries);
    return shown.length > 0 ? <Entries entries={shown} section={section} /> : <AllDoneLine count={entries.length} />;
  }
  return (
    <div className="flex flex-col gap-5">
      {runs.map((run) => {
        const shown = visible(run.entries);
        return (
          <div key={run.entries[0]!.id} className="flex flex-col gap-2.5">
            {run.hidden ? (
              <h3 className={cn(STICKY_HEADING, "m-0 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-(--muted) uppercase")}>
                <EyeOff aria-hidden="true" className="size-3.5" /> Hidden
              </h3>
            ) : (
              run.group && <GroupHeading name={run.group} entries={run.entries} />
            )}
            {shown.length > 0 && <Entries entries={shown} section={section} />}
          </div>
        );
      })}
    </div>
  );
}

function AllDoneLine({ count }: { count: number }) {
  return (
    <p className="m-0 inline-flex items-center gap-1.5 text-sm font-bold text-(--accent)">
      <Check aria-hidden="true" className="size-4" strokeWidth={3} /> All {count} done
    </p>
  );
}

function GroupHeading({ name, entries }: { name: string; entries: Entry[] }) {
  const { progress } = useChecklist();
  const p = entriesProgress(entries, progress);
  const complete = isComplete(p);
  return (
    <h3 className={cn(STICKY_HEADING, "m-0 flex items-center gap-3 text-xs font-bold tracking-wider uppercase", complete ? "text-(--accent)" : "text-(--muted)")}>
      <span className="inline-flex min-w-0 items-center gap-1.5">
        {complete && <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={3} />}
        <span className="truncate">{name}</span>
        {complete && <span className="sr-only">(complete)</span>}
      </span>
      <span aria-hidden="true" className="ml-auto h-1 w-12 shrink-0 overflow-hidden rounded-full bg-(--border) sm:w-20">
        <span className="block h-full rounded-full bg-(--accent) transition-[width] duration-300" style={{ width: `${p.percent}%` }} />
      </span>
      <span className={cn("shrink-0 text-sm tracking-normal tabular-nums normal-case", complete ? "text-(--accent)" : "text-(--text)")}>
        {p.done} / {p.total}
      </span>
    </h3>
  );
}

function ChipsGroup({ group }: { group: EntryGroup }) {
  const { progress } = useChecklist();
  const p = groupProgress(group, progress);
  return (
    <section aria-label={group.title} className="flex flex-col gap-3 rounded-(--radius-card) border-2 border-(--border) bg-(--surface) p-4 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <h3 className="m-0 text-lg font-extrabold">{group.title}</h3>
        <span className="text-sm font-bold tabular-nums">
          {p.done} / {p.total}
        </span>
      </header>
      <div className="flex flex-wrap gap-2">
        {group.entries
          .filter((e) => !e.retired)
          .flatMap((e) =>
            e.trackables
              .filter((t): t is CheckTrackable => t.kind === "check" && !t.retired)
              .map((t) => <CheckChip key={t.id} entryName={e.name} trackable={{ ...t, label: e.name }} />),
          )}
      </div>
    </section>
  );
}

export function SectionBlock({ section }: { section: Section }) {
  const { progress } = useChecklist();
  const p = sectionProgress(section, progress);
  const complete = isComplete(p);
  const entries = section.entries.filter((e) => !e.retired);

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="flex scroll-mt-20 flex-col gap-4">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b-2 border-(--border) pb-3">
        {section.label && <span className="basis-full text-sm font-bold text-(--muted) sm:basis-auto">{section.label}</span>}
        <h2 id={`${section.id}-title`} className="m-0 min-w-0 font-(family-name:--font-display) text-2xl font-black [text-transform:var(--display-case)]">
          {section.title}
        </h2>
        {/* Space is always reserved, so nothing moves when it appears. Just the check on phones. */}
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--accent) px-1.5 py-0.5 text-xs font-extrabold tracking-wider text-(--on-accent) uppercase sm:px-2.5"
          style={{ visibility: complete ? "visible" : "hidden" }}
          aria-hidden={!complete}
        >
          <Check className="size-3.5" strokeWidth={3} />
          <span className="sr-only sm:not-sr-only">Complete</span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-3">
          <span aria-hidden="true" className="h-1.5 w-14 overflow-hidden rounded-full bg-(--border) sm:w-24">
            <span className="block h-full rounded-full bg-(--accent) transition-[width]" style={{ width: `${p.percent}%` }} />
          </span>
          <span className="text-sm font-bold tabular-nums">
            {p.done} / {p.total}
          </span>
        </span>
      </header>
      <EntryRuns entries={entries} section={section} />
      {(section.extras ?? []).map((group) =>
        group.layout === "gallery" ? <GalleryGroup key={group.id} group={group} section={section} /> : <ChipsGroup key={group.id} group={group} />,
      )}
    </section>
  );
}
