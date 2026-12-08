"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";

import { saveCover } from "@/app/dev/covers/actions";
import { CoverArt } from "@/components/games/CoverArt";
import { ShelfTile } from "@/components/home/Shelf";
import { Spotlight } from "@/components/home/Spotlight";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COVER_ZOOM_MAX, COVER_ZOOM_MIN, DEFAULT_COVER_CROP, normalizeCrop, type CoverCrop } from "@/lib/games/cover";
import { coverDetailsOf, type CoverDetails } from "@/lib/games/cover-image";
import { COVER_IMAGE_TYPES } from "@/lib/games/import";
import type { Cover } from "@/lib/games/load";
import type { Game } from "@/lib/games/schema";
import { cn } from "@/lib/utils";

export type CropperGame = {
  game: Pick<Game, "slug" | "title" | "platforms" | "theme" | "accent" | "skin">;
  cover: Cover | null;
  /** The art manifest's `cover` entry, minus the file name (blank when there's none). */
  details: CoverDetails;
};

type Saved = { cover: Cover | null; details: CoverDetails };
type Picked = { file: File; url: string };

const SAMPLE = { done: 74, total: 358, percent: 20 };
const ACCEPT = Object.keys(COVER_IMAGE_TYPES).join(",");
export const LICENSES: { value: CoverDetails["license"]; label: string }[] = [
  { value: "official-unlicensed", label: "Official art, not licensed (fine while private)" },
  { value: "licensed", label: "Licensed" },
  { value: "original", label: "Our own art" },
];

/**
 * The editor behind /dev/covers. Pick a game; drop (or choose) a new image to
 * add or replace its cover, and fill in where it came from (the art policy).
 * Then drag the cover in the big frame to move it, scroll (or use the slider)
 * to zoom, and choose "Fill the frame" (crop) or "Whole cover" (the whole box
 * over a blurred copy). The previews are the real shelf tile and Spotlight, so
 * what you see is what the home page shows, before anything is saved.
 * Keyboard: arrows move (Shift for bigger steps), + / − zoom.
 */
export function CoverCropper({ games }: { games: CropperGame[] }) {
  const [slug, setSlug] = useState(games.find((g) => g.cover)?.game.slug ?? games[0]?.game.slug ?? "");
  // Edits per game survive switching between games until saved.
  const [saved, setSaved] = useState<Record<string, Saved>>(() => Object.fromEntries(games.map((g) => [g.game.slug, { cover: g.cover, details: g.details }])));
  const [crops, setCrops] = useState<Record<string, CoverCrop>>({});
  const [details, setDetails] = useState<Record<string, CoverDetails>>({});
  const [picked, setPicked] = useState<Record<string, Picked>>({});
  const [status, setStatus] = useState<{ kind: "ok" | "error"; lines: string[] } | null>(null);
  const [saving, startSaving] = useTransition();

  const current = games.find((g) => g.game.slug === slug);
  if (!current) return <p className="text-muted-foreground">No games yet.</p>;

  const base = saved[slug]!;
  const crop = crops[slug] ?? base.cover?.crop ?? DEFAULT_COVER_CROP;
  const form = details[slug] ?? base.details;
  const image = picked[slug];
  const cover: Cover | null = image ? { src: image.url, alt: form.alt, crop } : base.cover && { ...base.cover, crop };

  const dirty = (s: string) => {
    const b = saved[s]!;
    return (
      picked[s] !== undefined ||
      (crops[s] !== undefined && !sameCrop(crops[s]!, b.cover?.crop ?? DEFAULT_COVER_CROP)) ||
      (details[s] !== undefined && !sameDetails(details[s]!, b.details))
    );
  };
  const setCrop = (next: CoverCrop) => {
    setStatus(null);
    setCrops((c) => ({ ...c, [slug]: normalizeCrop(next) }));
  };
  const setField = (key: keyof CoverDetails, value: string) => {
    setStatus(null);
    setDetails((d) => ({ ...d, [slug]: { ...form, [key]: value } }));
  };
  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!(file.type in COVER_IMAGE_TYPES)) {
      setStatus({ kind: "error", lines: [`Use a PNG, JPEG, WebP or AVIF image (got ${file.type || "an unknown type"}).`] });
      return;
    }
    if (image) URL.revokeObjectURL(image.url);
    setStatus(null);
    setPicked((p) => ({ ...p, [slug]: { file, url: URL.createObjectURL(file) } }));
  };
  const clearDrafts = () => {
    if (image) URL.revokeObjectURL(image.url);
    setPicked((p) => without(p, slug));
    setCrops((c) => without(c, slug));
    setDetails((d) => without(d, slug));
  };

  function save() {
    const data = new FormData();
    data.set("slug", slug);
    data.set("crop", JSON.stringify(crop));
    for (const [key, value] of Object.entries(form)) data.set(key, value);
    if (image) data.set("image", image.file);
    startSaving(async () => {
      const result = await saveCover(data);
      if (!result.ok) {
        setStatus({ kind: "error", lines: result.problems });
        return;
      }
      setSaved((s) => ({ ...s, [slug]: { cover: { src: result.src, alt: result.item.alt, crop: result.crop }, details: coverDetailsOf(result.item) } }));
      clearDrafts();
      setStatus({
        kind: "ok",
        lines: result.files.length ? ["Saved. Commit these to keep them:", ...result.files] : ["Nothing had changed."],
      });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Game" className="flex flex-wrap gap-2">
        {games.map(({ game }) => (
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
            {!saved[game.slug]!.cover && <span className="ml-1.5 font-normal opacity-70">(no cover)</span>}
            {dirty(game.slug) && <span className="ml-1.5" aria-label="(unsaved)">•</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-5">
          {cover ? (
            <DragFrame game={current.game} cover={cover} crop={crop} onChange={setCrop} />
          ) : (
            <CoverArt game={current.game} cover={null} sizes="320px" className="w-full rounded-2xl shadow-lg" />
          )}

          <ImageDrop key={slug} hasCover={Boolean(base.cover)} picked={image?.file ?? null} onPick={pick} />

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-sm font-semibold">Where it came from</legend>
            <Field label="Alt text" hint="What the image shows, e.g. “Box art: Mario riding Yoshi”.">
              {(id) => <Input id={id} value={form.alt} onChange={(e) => setField("alt", e.target.value)} />}
            </Field>
            <Field label="Source URL" hint="The page you got it from. Only our own art may leave it blank.">
              {(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={form.source} onChange={(e) => setField("source", e.target.value)} />}
            </Field>
            <Field label="Owner" hint="Who owns the art, e.g. Nintendo.">
              {(id) => <Input id={id} value={form.owner} onChange={(e) => setField("owner", e.target.value)} />}
            </Field>
            <Field label="License">
              {(id) => (
                <select
                  id={id}
                  value={form.license}
                  onChange={(e) => setField("license", e.target.value)}
                  className="h-9 rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {LICENSES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </fieldset>

          {cover && (
            <>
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
            </>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={saving || !dirty(slug) || !cover}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setStatus(null);
                clearDrafts();
              }}
              disabled={!dirty(slug)}
            >
              Undo changes
            </Button>
            {cover && (
              <Button variant="ghost" onClick={() => setCrop({ ...DEFAULT_COVER_CROP, fit: crop.fit })}>
                Reset framing
              </Button>
            )}
          </div>
          <div role="status" className={cn("min-h-5 text-sm", status?.kind === "error" ? "text-destructive" : "text-muted-foreground")}>
            {status ? (
              <ul className="flex flex-col gap-0.5">
                {status.lines.map((line) => (
                  <li key={line} className="break-all">
                    {line}
                  </li>
                ))}
              </ul>
            ) : dirty(slug) ? (
              "Unsaved changes."
            ) : null}
          </div>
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

/** Drop an image on it, or click to choose one. */
export function ImageDrop({
  hasCover,
  picked,
  onPick,
  hint = "PNG, JPEG, WebP or AVIF, under 5 MB. Portrait box art works best.",
}: {
  hasCover: boolean;
  picked: File | null;
  onPick: (file: File | undefined) => void;
  hint?: string;
}) {
  const id = useId();
  const [over, setOver] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{hasCover ? "Replace the image" : "Add an image"}</span>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          onPick(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-5 text-center text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          over ? "border-foreground bg-muted" : "border-input hover:bg-muted/60",
        )}
      >
        <span className="font-semibold break-all">{picked ? picked.name : "Drop an image here, or click to choose"}</span>
        <span className="text-muted-foreground">
          {picked ? `${Math.round(picked.size / 1024)} KB, not saved yet` : hint}
        </span>
        <input
          id={id}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(e) => {
            onPick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  const rest = { ...record };
  delete rest[key];
  return rest;
}

function sameDetails(a: CoverDetails, b: CoverDetails): boolean {
  return a.alt === b.alt && a.source === b.source && a.owner === b.owner && a.license === b.license;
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

export function Slider({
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

export function Preview({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-xs font-semibold tracking-wide text-muted-foreground">{label}</figcaption>
      {children}
    </figure>
  );
}
