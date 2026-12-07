"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import Link from "next/link";
import { useMemo, useState, useTransition, type CSSProperties, type ReactNode } from "react";

import { saveShowcase } from "@/app/(account)/settings/profile/actions";
import { AchievementBadge } from "@/components/profile/AchievementBadge";
import { Panel } from "@/components/profile/Panel";
import { Button } from "@/components/ui/button";
import type { AchievementTier } from "@/lib/games/schema";
import { FEATURED_MAX, SHOWCASE_MAX } from "@/lib/profiles/showcase";
import { TIER_COLORS } from "@/lib/themes/tokens";
import { cn } from "@/lib/utils";

/**
 * Showcase settings (docs/decisions/2026-12-03-profile-achievements.md):
 * "Featured (up to 4)" and "Shelf" zones filled from the player's earned
 * achievements, by drag and drop (@dnd-kit: pointer, touch on the handle,
 * keyboard) or by the buttons on each item. Saved on its own, as one list.
 * Until the player saves a choice, the profile shows their best automatically.
 */

export type EditorItem = { id: string; name: string; tier: AchievementTier; badge: Parameters<typeof AchievementBadge>[0]["name"]; gameTitle: string };

type Zone = "featured" | "shelf" | "pool";
type Zones = Record<Zone, string[]>;

const ZONES: readonly Zone[] = ["featured", "shelf", "pool"];
const ZONE_NAME: Record<Zone, string> = { featured: "Featured", shelf: "Shelf", pool: "Your achievements" };
const TIER_WORD: Record<AchievementTier, string> = { bronze: "Bronze", silver: "Silver", gold: "Gold", platinum: "Platinum" };
/** shadcn's destructive red is too dark on the default surface; this passes 4.5:1 (as the profile form). */
const ERROR_TEXT = "text-[#FF8F85]";

export function ShowcaseEditor({
  items,
  initial,
  chosen,
  version,
  ign,
}: {
  /** Every earned achievement (highest ladder steps), best first. */
  items: readonly EditorItem[];
  /** What the profile shows now. */
  initial: { featured: string[]; shelf: string[] };
  /** Whether the player has saved a choice (else it's the automatic best). */
  chosen: boolean;
  /** Changes when the saved showcase changes on the server, to reset the zones. */
  version: string;
  ign: string;
}) {
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const rank = useMemo(() => new Map(items.map((item, i) => [item.id, i])), [items]);
  const fromInitial = (): Zones => {
    const placed = new Set([...initial.featured, ...initial.shelf]);
    return { featured: initial.featured, shelf: initial.shelf, pool: items.map((i) => i.id).filter((id) => !placed.has(id)) };
  };

  const [zones, setZones] = useState<Zones>(fromInitial);
  const [seenVersion, setSeenVersion] = useState(version);
  const [status, setStatus] = useState<{ kind: "saved" | "error"; text: string } | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // A save (or "use my best") refreshes the page: take the server's version.
  if (version !== seenVersion) {
    setSeenVersion(version);
    setZones(fromInitial());
  }

  const dirty = zones.featured.join() !== initial.featured.join() || zones.shelf.join() !== initial.shelf.join();
  const placedCount = zones.featured.length + zones.shelf.length;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const zoneOf = (id: UniqueIdentifier): Zone | null => {
    if (ZONES.includes(id as Zone)) return id as Zone;
    return ZONES.find((z) => zones[z].includes(String(id))) ?? null;
  };

  /** Whether an item from `from` may go into `to` (the limits). */
  const fits = (from: Zone, to: Zone, z: Zones = zones) => {
    if (from === to || to === "pool") return true;
    if (to === "featured" && z.featured.length >= FEATURED_MAX) return false;
    if (from === "pool" && z.featured.length + z.shelf.length >= SHOWCASE_MAX) return false;
    return true;
  };

  /** Moves an item into a zone (at `index`, else the end); the pool stays in best-first order. */
  const move = (id: string, to: Zone, index?: number) => {
    setStatus(null);
    setZones((z) => {
      const from = ZONES.find((zone) => z[zone].includes(id));
      if (!from || !fits(from, to, z)) return z;
      const next: Zones = { featured: z.featured.filter((x) => x !== id), shelf: z.shelf.filter((x) => x !== id), pool: z.pool.filter((x) => x !== id) };
      const list = [...next[to]];
      list.splice(index ?? list.length, 0, id);
      next[to] = to === "pool" ? list.sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0)) : list;
      return next;
    });
  };

  const onDragStart = ({ active }: DragStartEvent) => setActiveId(String(active.id));

  // Crossing into another zone happens while dragging, so the gap opens there.
  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const from = zoneOf(active.id);
    const to = zoneOf(over.id);
    if (!from || !to || from === to || !fits(from, to)) return;
    const overIndex = zones[to].indexOf(String(over.id));
    move(String(active.id), to, overIndex >= 0 ? overIndex : undefined);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;
    const zone = zoneOf(active.id);
    if (!zone || zone !== zoneOf(over.id) || zone === "pool") return;
    const from = zones[zone].indexOf(String(active.id));
    const to = zones[zone].indexOf(String(over.id));
    if (from >= 0 && to >= 0 && from !== to) {
      setStatus(null);
      setZones((z) => ({ ...z, [zone]: arrayMove(z[zone], from, to) }));
    }
  };

  const nameOf = (id: UniqueIdentifier) => byId.get(String(id))?.name ?? "Achievement";
  const where = (id: UniqueIdentifier | undefined) => {
    if (id === undefined) return "";
    const zone = zoneOf(id);
    if (!zone) return "";
    const index = zones[zone].indexOf(String(id));
    return index >= 0 ? `${ZONE_NAME[zone]}, position ${index + 1} of ${zones[zone].length}` : ZONE_NAME[zone];
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}. ${where(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is in ${where(active.id)}.` : `${nameOf(active.id)} is not over a list.`),
    onDragEnd: ({ active, over }) => (over ? `Dropped ${nameOf(active.id)} in ${where(active.id)}.` : `Dropped ${nameOf(active.id)}.`),
    onDragCancel: ({ active }) => `Cancelled. ${nameOf(active.id)} went back.`,
  };

  const save = (choice: { id: string; featured: boolean }[], done: string) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveShowcase(choice);
      setStatus(result.ok ? { kind: "saved", text: done } : { kind: "error", text: result.error });
    });
  };

  const active = activeId ? byId.get(activeId) : undefined;

  return (
    <Panel id="settings-showcase" title="Showcase" count={`${placedCount} / ${SHOWCASE_MAX}`}>
      <div className="flex flex-col gap-5">
        <p className="m-0 text-sm text-(--muted)">
          {chosen
            ? "Your profile shows the achievements below, in this order. Drag them by the handle, or use the buttons."
            : "Your profile shows your best achievements automatically. Change anything below and save to choose your own."}
        </p>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={() => setActiveId(null)}
          accessibility={{
            announcements,
            screenReaderInstructions: {
              draggable: "To pick up an achievement, press Space or Enter. Use the arrow keys to move it, between lists too. Press Space or Enter to drop it, or Escape to cancel.",
            },
          }}
        >
          <ZoneList zone="featured" title={`Featured (up to ${FEATURED_MAX})`} hint="One at a time, full width, at the top of your profile." ids={zones.featured} empty="Drag an achievement here, or press ★ on one, to feature it.">
            {zones.featured.map((id) => (
              <SortableItem key={id} item={byId.get(id)!}>
                <ItemButton label={`Move ${byId.get(id)!.name} to the shelf`} onClick={() => move(id, "shelf", 0)} disabled={!fits("featured", "shelf")}>
                  <StarIcon filled />
                </ItemButton>
                <ItemButton label={`Remove ${byId.get(id)!.name}`} onClick={() => move(id, "pool")}>
                  <CrossIcon />
                </ItemButton>
              </SortableItem>
            ))}
          </ZoneList>

          <ZoneList zone="shelf" title="Shelf" hint={`Below the featured ones. Up to ${SHOWCASE_MAX} in all.`} ids={zones.shelf} empty="Nothing on the shelf.">
            {zones.shelf.map((id) => (
              <SortableItem key={id} item={byId.get(id)!}>
                <ItemButton label={`Feature ${byId.get(id)!.name}`} onClick={() => move(id, "featured")} disabled={!fits("shelf", "featured")}>
                  <StarIcon />
                </ItemButton>
                <ItemButton label={`Remove ${byId.get(id)!.name}`} onClick={() => move(id, "pool")}>
                  <CrossIcon />
                </ItemButton>
              </SortableItem>
            ))}
          </ZoneList>

          <ZoneList
            zone="pool"
            title="Your achievements"
            hint={zones.pool.length > 0 ? "Earned, but not on your profile." : undefined}
            ids={zones.pool}
            empty={items.length === 0 ? "Tick things off in a game to earn achievements." : "Everything you've earned is on your profile."}
          >
            {zones.pool.map((id) => (
              <SortableItem key={id} item={byId.get(id)!}>
                <ItemButton label={`Add ${byId.get(id)!.name} to the shelf`} onClick={() => move(id, "shelf")} disabled={!fits("pool", "shelf")}>
                  <PlusIcon />
                </ItemButton>
              </SortableItem>
            ))}
          </ZoneList>

          <DragOverlay dropAnimation={null}>{active ? <ItemCard item={active} lifted /> : null}</DragOverlay>
        </DndContext>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            type="button"
            size="lg"
            disabled={pending || !dirty}
            onClick={() => save([...zones.featured.map((id) => ({ id, featured: true })), ...zones.shelf.map((id) => ({ id, featured: false }))], "Showcase saved.")}
            className="h-11 rounded-(--radius-control) bg-(--accent) px-6 text-base font-bold text-(--on-accent) hover:bg-(--accent)/90 focus-visible:ring-(--accent)/50"
          >
            {pending ? "Saving…" : "Save showcase"}
          </Button>
          {chosen && (
            <button
              type="button"
              disabled={pending}
              onClick={() => save([], "Your profile shows your best achievements again.")}
              className="rounded-sm text-sm font-semibold text-(--accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) disabled:opacity-50"
            >
              Use my best automatically
            </button>
          )}
          <p role="status" className={cn("m-0 text-sm", status?.kind === "error" ? ERROR_TEXT : "text-(--muted)")}>
            {status?.kind === "saved" && !dirty ? (
              <>
                {status.text}{" "}
                <Link href={`/u/${ign}`} className="font-semibold text-(--accent) underline-offset-4 hover:underline">
                  View my profile
                </Link>
              </>
            ) : status?.kind === "error" ? (
              status.text
            ) : null}
          </p>
        </div>
      </div>
    </Panel>
  );
}

function ZoneList({ zone, title, hint, ids, empty, children }: { zone: Zone; title: string; hint?: string; ids: string[]; empty: string; children: ReactNode }) {
  // The list itself is a drop target only while it's empty (its items are,
  // otherwise). A non-empty list as a target traps keyboard dragging: its top
  // is always "above" the item, so arrow keys never leave it.
  const { setNodeRef, isOver } = useDroppable({ id: zone, disabled: ids.length > 0 });
  const headingId = `showcase-zone-${zone}`;
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 id={headingId} className="m-0 font-(family-name:--font-display) text-base font-bold">
          {title}
        </h3>
        {hint && <p className="m-0 text-xs text-(--muted)">{hint}</p>}
      </div>
      <SortableContext id={zone} items={ids} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          aria-labelledby={headingId}
          className={cn(
            "m-0 flex min-h-14 list-none flex-col gap-1.5 rounded-xl border border-dashed p-1.5 transition-colors motion-reduce:transition-none",
            isOver ? "border-(--accent) bg-(--accent)/5" : "border-(--border)",
            zone === "pool" && "max-h-[420px] overflow-y-auto",
          )}
        >
          {children}
          {ids.length === 0 && <li className="px-2.5 py-3 text-sm text-(--muted)">{empty}</li>}
        </ul>
      </SortableContext>
    </section>
  );
}

function SortableItem({ item, children }: { item: EditorItem; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style: CSSProperties = {
    transform: transform ? `translate3d(${Math.round(transform.x)}px, ${Math.round(transform.y)}px, 0)` : undefined,
    transition,
  };
  return (
    <li ref={setNodeRef} style={style} className={cn(isDragging && "opacity-40")}>
      <ItemCard
        item={item}
        handle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Drag ${item.name}`}
            className="grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-md text-(--muted) outline-offset-1 hover:text-(--text) focus-visible:outline-2 focus-visible:outline-(--accent) active:cursor-grabbing"
          >
            <GripIcon />
          </button>
        }
      >
        {children}
      </ItemCard>
    </li>
  );
}

function ItemCard({ item, handle, lifted, children }: { item: EditorItem; handle?: ReactNode; lifted?: boolean; children?: ReactNode }) {
  const tier = TIER_COLORS[item.tier];
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border bg-(--surface-2) py-1.5 pr-1.5 pl-1",
        lifted ? "border-(--accent) shadow-[0_8px_24px_#0008]" : "border-(--border)",
      )}
      style={{ borderLeftColor: lifted ? undefined : tier, borderLeftWidth: 3 }}
    >
      {handle ?? (
        <span className="grid size-9 shrink-0 place-items-center text-(--muted)">
          <GripIcon />
        </span>
      )}
      <AchievementBadge name={item.badge} className="size-5" style={{ color: tier }} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span data-slot="item-name" className="line-clamp-2 text-sm leading-tight font-bold break-words">
          {item.name}
        </span>
        <span className="truncate text-xs text-(--muted)">
          <span className="font-bold" style={{ color: tier }}>
            {TIER_WORD[item.tier]}
          </span>{" "}
          · {item.gameTitle}
        </span>
      </div>
      {children && <div className="flex shrink-0 items-center gap-0.5">{children}</div>}
    </div>
  );
}

function ItemButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-9 place-items-center rounded-md text-(--muted) outline-offset-1 hover:bg-(--bg) hover:text-(--text) focus-visible:outline-2 focus-visible:outline-(--accent) disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-(--muted)"
    >
      {children}
    </button>
  );
}

const ICON = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className: "size-4" } as const;

function GripIcon() {
  return (
    <svg {...ICON} fill="currentColor" stroke="none">
      {[6, 12, 18].flatMap((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
    </svg>
  );
}

function StarIcon({ filled }: { filled?: boolean }) {
  return (
    <svg {...ICON} fill={filled ? "currentColor" : "none"}>
      <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg {...ICON}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg {...ICON}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
