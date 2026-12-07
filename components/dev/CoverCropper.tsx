"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";

import { saveCoverCrop } from "@/app/dev/covers/actions";
import { CoverArt } from "@/components/games/CoverArt";
import { ShelfTile } from "@/components/home/Shelf";
import { Spotlight } from "@/components/home/Spotlight";
import { Button } from "@/components/ui/button";
import { COVER_ZOOM_MAX, COVER_ZOOM_MIN, DEFAULT_COVER_CROP, normalizeCrop, type CoverCrop } from "@/lib/games/cover";
import type { Cover } from "@/lib/games/load";
import type { Game } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

export type CropperGame = {
  game: Pick<Game, "slug" | "title" | "platforms" | "theme" | "accent" | "skin">;
  cover: Cover | null;
};

const SAMPLE = { done: 74, total: 358, percent: 20 };

/**
 * The editor behind /dev/covers. Pick a game, then drag the cover in the big
 * frame to move it, scroll (or use the slider) to zoom, and choose "Fill the
 * frame" (crop) or "Whole cover" (the whole box over a blurred copy). The
 * previews are the real shelf tile and Spotlight, so what you see is what the
 * home page shows. Keyboard: arrows move (Shift for bigger steps), + / − zoom.
 */
export function CoverCropper({ games }: { games: CropperGame[] }) {
  const withCover = games.filter((g) => g.cover);
  const [slug, setSlug] = useState(withCover[0]?.game.slug ?? "");
  // Edits per game survive switching between games until saved.
  const [drafts, setDrafts] = useState<Record<string, CoverCrop>>({});
  const [saved, setSaved] = useState<Record<string, CoverCrop>>(() => Object.fromEntries(withCover.map((g) => [g.game.slug, g.cover!.crop])));
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const current = withCover.find((g) => g.game.slug === slug);
  if (!current) {
    return <p className="text-muted-foreground">No game has a cover yet. Add one to a game&apos;s art.ts as <code>cover</code>.</p>;
  }

  const crop = drafts[slug] ?? saved[slug]!;
  const dirty = (s: string) => drafts[s] !== undefined && !sameCrop(drafts[s]!, saved[s]!);
  const setCrop = (next: CoverCrop) => {
    setStatus(null);
    setDrafts((d) => ({ ...d, [slug]: normalizeCrop(next) }));
  };
  const cover: Cover = { ...current.cover!, crop };

  function save() {
    startSaving(async () => {
      const result = await saveCoverCrop(slug, crop);
      if (!result.ok) {
        setStatus({ kind: "error", text: result.error });
        return;
      }
      setSaved((s) => ({ ...s, [slug]: result.crop }));
      setDrafts((d) => {
        const rest = { ...d };
        delete rest[slug];
        return rest;
      });
      setStatus({ kind: "ok", text: `Saved to ${result.file}. Commit it to keep it.` });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Game" className="flex flex-wrap gap-2">
        {withCover.map(({ game }) => (
          <button
            key={game.slug}
            role="tab"
            type="button"
            aria-selected={game.slug === slug}
            onClick={() => {
              setSlug(game.slug);
              setStatus(null);
            }}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              game.slug === slug ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            {game.title}
            {dirty(game.slug) && <span className="ml-1.5" aria-label="(unsaved)">•</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-4">
          <DragFrame game={current.game} cover={cover} crop={crop} onChange={setCrop} />

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-semibold">Fit</legend>
            {(
              [
                ["cover", "Fill the frame", "Crops whatever doesn't fit."],
                ["contain", "Whole cover", "The whole box over a blurred copy of itself."],
              ] as const
            ).map(([fit, label, hint]) => (
              <label key={fit} className="flex cursor-pointer items-start gap-2 text-sm">
                <input type="radio" name="fit" className="mt-1" checked={crop.fit === fit} onChange={() => setCrop({ ...crop, fit })} />
                <span>
                  <span className="font-semibold">{label}</span> <span className="text-muted-foreground">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <Slider label="Zoom" value={crop.zoom} min={COVER_ZOOM_MIN} max={COVER_ZOOM_MAX} step={0.01} format={(v) => `${v.toFixed(2)}×`} onChange={(zoom) => setCrop({ ...crop, zoom })} />
          <Slider label="Left – right" value={crop.x} min={0} max={100} step={0.5} format={(v) => `${Math.round(v)}%`} onChange={(x) => setCrop({ ...crop, x })} />
          <Slider label="Top – bottom" value={crop.y} min={0} max={100} step={0.5} format={(v) => `${Math.round(v)}%`} onChange={(y) => setCrop({ ...crop, y })} />

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={saving || !dirty(slug)}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button variant="outline" onClick={() => setCrop(saved[slug]!)} disabled={!dirty(slug)}>
              Undo changes
            </Button>
            <Button variant="ghost" onClick={() => setCrop({ ...DEFAULT_COVER_CROP, fit: crop.fit })}>
              Reset framing
            </Button>
          </div>
          <p role="status" className={cn("min-h-5 text-sm", status?.kind === "error" ? "text-destructive" : "text-muted-foreground")}>
            {status?.text ?? (dirty(slug) ? "Unsaved changes." : "")}
          </p>
        </div>

        {/* Live previews: the real components, inert so a click doesn't leave the tool. */}
        <div className="flex flex-col gap-6" inert>
          <Preview label="Spotlight (your most recently played game)">
            <Spotlight game={current.game} cover={cover} progress={SAMPLE} lastSection={{ title: "Section", progress: { done: 6, total: 10, percent: 60 } }} />
          </Preview>
          <div className="flex flex-wrap items-end gap-8">
            <Preview label="Shelf, desktop">
              <div className="w-[190px]">
                <ShelfTile game={current.game} cover={cover} progress={SAMPLE} />
              </div>
            </Preview>
            <Preview label="Shelf, not started">
              <div className="w-[190px]">
                <ShelfTile game={current.game} cover={cover} />
              </div>
            </Preview>
            <Preview label="Shelf, phone">
              <div className="w-[165px]">
                <ShelfTile game={current.game} cover={cover} progress={SAMPLE} />
              </div>
            </Preview>
          </div>
        </div>
      </div>
    </div>
  );
}

function sameCrop(a: CoverCrop, b: CoverCrop): boolean {
  return a.fit === b.fit && a.x === b.x && a.y === b.y && a.zoom === b.zoom;
}

/**
 * The big frame you drag in. Dragging moves the picture with the pointer: in
 * "Fill" the focal point moves the other way (showing more of the side you drag
 * away from); in "Whole cover" it moves the box itself.
 */
function DragFrame({
  game,
  cover,
  crop,
  onChange,
}: {
  game: CropperGame["game"];
  cover: Cover;
  crop: CoverCrop;
  onChange: (crop: CoverCrop) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; crop: CoverCrop } | null>(null);
  // The wheel handler needs the latest crop without re-binding on every change.
  const latest = useRef({ crop, onChange });
  useEffect(() => {
    latest.current = { crop, onChange };
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Not React's onWheel: it's passive, and the page mustn't scroll while zooming.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { crop: c, onChange: change } = latest.current;
      change({ ...c, zoom: c.zoom * Math.exp(-e.deltaY / 600) });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const direction = crop.fit === "cover" ? -1 : 1;

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label={`${game.title} cover. Drag or use the arrow keys to move it, scroll or + and − to zoom.`}
      className="cursor-grab touch-none rounded-2xl outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, crop };
      }}
      onPointerMove={(e) => {
        const start = drag.current;
        const box = ref.current?.getBoundingClientRect();
        if (!start || !box) return;
        const dx = ((e.clientX - start.x) / box.width) * 100;
        const dy = ((e.clientY - start.y) / box.height) * 100;
        onChange({ ...start.crop, x: start.crop.x + (direction * dx) / start.crop.zoom, y: start.crop.y + (direction * dy) / start.crop.zoom });
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 10 : 1;
        const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (move[e.key]) {
          e.preventDefault();
          const [dx, dy] = move[e.key]!;
          onChange({ ...crop, x: crop.x + direction * dx, y: crop.y + direction * dy });
        } else if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          onChange({ ...crop, zoom: crop.zoom + 0.05 });
        } else if (e.key === "-") {
          e.preventDefault();
          onChange({ ...crop, zoom: crop.zoom - 0.05 });
        }
      }}
    >
      <CoverArt game={game} cover={cover} sizes="320px" priority className="pointer-events-none w-full rounded-2xl shadow-lg">
        {/* Thirds, to line things up. */}
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="border-[0.5px] border-white/25" />
          ))}
        </div>
      </CoverArt>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="flex justify-between">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <span aria-hidden="true" className="text-muted-foreground tabular-nums">
          {format(value)}
        </span>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-foreground"
      />
    </div>
  );
}

function Preview({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-xs font-semibold tracking-wide text-muted-foreground">{label}</figcaption>
      {children}
    </figure>
  );
}
