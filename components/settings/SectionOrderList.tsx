"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { CSSProperties, ReactNode } from "react";

import { PROFILE_SECTION_NAMES, type ProfileSection } from "@/lib/profiles/theme";
import { cn } from "@/lib/utils";

/**
 * The profile's sections as a sortable list (#31): drag by the handle (mouse,
 * touch, or keyboard: Space, arrows, Space), or use the up/down buttons. Same
 * library and screen-reader announcements as the showcase editor. The hero
 * always stays on top, so it isn't in the list.
 */
export function SectionOrderList({ order, onChange }: { order: readonly ProfileSection[]; onChange: (order: ProfileSection[]) => void }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const nameOf = (id: UniqueIdentifier) => PROFILE_SECTION_NAMES[id as ProfileSection] ?? "Section";
  const where = (id: UniqueIdentifier) => `position ${order.indexOf(id as ProfileSection) + 1} of ${order.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}, ${where(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is over ${nameOf(over.id)}, ${where(over.id)}.` : `${nameOf(active.id)} is not over the list.`),
    onDragEnd: ({ active, over }) => (over ? `Dropped ${nameOf(active.id)} at ${where(over.id)}.` : `Dropped ${nameOf(active.id)}.`),
    onDragCancel: ({ active }) => `Cancelled. ${nameOf(active.id)} went back.`,
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = order.indexOf(active.id as ProfileSection);
    const to = order.indexOf(over.id as ProfileSection);
    if (from >= 0 && to >= 0) onChange(arrayMove([...order], from, to));
  };

  const move = (index: number, by: -1 | 1) => onChange(arrayMove([...order], index, index + by));

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable: "To pick up a section, press Space or Enter. Use the up and down arrow keys to move it. Press Space or Enter to drop it, or Escape to cancel.",
        },
      }}
    >
      <SortableContext items={[...order]} strategy={verticalListSortingStrategy}>
        <ol aria-label="Section order" className="m-0 flex list-none flex-col gap-1.5 p-0">
          {order.map((section, i) => (
            <SortableSection key={section} section={section} position={i + 1}>
              <MoveButton label={`Move ${PROFILE_SECTION_NAMES[section]} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                <path d="M6 15l6-6 6 6" />
              </MoveButton>
              <MoveButton label={`Move ${PROFILE_SECTION_NAMES[section]} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}>
                <path d="M6 9l6 6 6-6" />
              </MoveButton>
            </SortableSection>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function SortableSection({ section, position, children }: { section: ProfileSection; position: number; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: section });
  const style: CSSProperties = {
    transform: transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined,
    transition,
  };
  const name = PROFILE_SECTION_NAMES[section];
  return (
    <li
      ref={setNodeRef}
      style={style}
      data-section={section}
      className={cn(
        "flex items-center gap-2 rounded-lg border bg-(--surface-2) py-1.5 pr-1.5 pl-1",
        isDragging ? "relative z-10 border-(--accent) shadow-[0_8px_24px_#0008]" : "border-(--border)",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag ${name}`}
        className="grid size-9 shrink-0 cursor-grab touch-none place-items-center rounded-md text-(--muted) outline-offset-1 hover:text-(--text) focus-visible:outline-2 focus-visible:outline-(--accent) active:cursor-grabbing"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-4">
          <circle cx="9" cy="6" r="1.6" />
          <circle cx="15" cy="6" r="1.6" />
          <circle cx="9" cy="12" r="1.6" />
          <circle cx="15" cy="12" r="1.6" />
          <circle cx="9" cy="18" r="1.6" />
          <circle cx="15" cy="18" r="1.6" />
        </svg>
      </button>
      <span className="w-5 shrink-0 text-center text-xs text-(--muted) tabular-nums" aria-hidden="true">
        {position}
      </span>
      <span className="min-w-0 flex-1 text-sm font-bold">{name}</span>
      <div className="flex shrink-0 items-center gap-0.5">{children}</div>
    </li>
  );
}

function MoveButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-md text-(--muted) outline-offset-1 hover:text-(--text) focus-visible:outline-2 focus-visible:outline-(--accent) disabled:opacity-30 disabled:hover:text-(--muted)"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="size-4">
        {children}
      </svg>
    </button>
  );
}
