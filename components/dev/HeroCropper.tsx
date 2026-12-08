"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { saveHero } from "@/app/dev/heroes/actions";
import { Field, ImageDrop, LICENSES, Preview, Slider, without } from "@/components/dev/CoverCropper";
import { HeroCard } from "@/components/profile/Showcase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { coverDetailsOf, type CoverDetails } from "@/lib/games/cover-image";
import { COVER_ZOOM_MAX, COVER_ZOOM_MIN } from "@/lib/games/cover";
import { DEFAULT_HERO_CROP, normalizeHeroCrop, type HeroCrop } from "@/lib/games/hero";
import { COVER_IMAGE_TYPES } from "@/lib/games/import";
import type { Hero } from "@/lib/games/load";
import type { ShowcaseCard } from "@/lib/profiles/showcase";
import { cn } from "@/lib/utils";

export type HeroToolGame = {
  slug: string;
  title: string;
  hero: Hero | null;
  /** The art manifest's `hero` entry, minus the file name (blank when there's none). */
  details: CoverDetails;
  /** The game's platinum achievement as a showcase card, for the previews (the tool fills in `hero`). */
  card: ShowcaseCard;
};

type Saved = { hero: Hero | null; details: CoverDetails };
type Picked = { file: File; url: string };

/**
 * The editor behind /dev/heroes. Pick a game; drop (or choose) an image to add
 * or replace its platinum hero image, and fill in where it came from (the art
 * policy). Then drag the big preview to move the picture, scroll (or use the
 * slider) to zoom. The previews are the real featured card, desktop and phone,
 * so what you see is what a profile shows. Keyboard: arrows move (Shift for
 * bigger steps), + / − zoom.
 */
export function HeroCropper({ games }: { games: HeroToolGame[] }) {
  const [slug, setSlug] = useState(games[0]?.slug ?? "");
  const [saved, setSaved] = useState<Record<string, Saved>>(() => Object.fromEntries(games.map((g) => [g.slug, { hero: g.hero, details: g.details }])));
  const [crops, setCrops] = useState<Record<string, HeroCrop>>({});
  const [details, setDetails] = useState<Record<string, CoverDetails>>({});
  const [picked, setPicked] = useState<Record<string, Picked>>({});
  const [status, setStatus] = useState<{ kind: "ok" | "error"; lines: string[] } | null>(null);
  const [saving, startSaving] = useTransition();

  const current = games.find((g) => g.slug === slug);
  if (!current) return <p className="text-muted-foreground">No games yet.</p>;

  const base = saved[slug]!;
  const crop = crops[slug] ?? base.hero?.crop ?? DEFAULT_HERO_CROP;
  const form = details[slug] ?? base.details;
  const image = picked[slug];
  const hero: Hero | null = image ? { src: image.url, alt: form.alt, crop } : base.hero && { ...base.hero, crop };
  const card: ShowcaseCard = { ...current.card, hero };

  const dirty = (s: string) => {
    const b = saved[s]!;
    return (
      picked[s] !== undefined ||
      (crops[s] !== undefined && !sameCrop(crops[s]!, b.hero?.crop ?? DEFAULT_HERO_CROP)) ||
      (details[s] !== undefined && !sameDetails(details[s]!, b.details))
    );
  };
  const setCrop = (next: HeroCrop) => {
    setStatus(null);
    setCrops((c) => ({ ...c, [slug]: normalizeHeroCrop(next) }));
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
      const result = await saveHero(data);
      if (!result.ok) {
        setStatus({ kind: "error", lines: result.problems });
        return;
      }
      setSaved((s) => ({ ...s, [slug]: { hero: { src: result.src, alt: result.item.alt, crop: result.crop }, details: coverDetailsOf(result.item) } }));
      clearDrafts();
      setStatus({ kind: "ok", lines: result.files.length ? ["Saved. Commit these to keep them:", ...result.files] : ["Nothing had changed."] });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Game" className="flex flex-wrap gap-2">
        {games.map((g) => (
          <button
            key={g.slug}
            role="tab"
            type="button"
            aria-selected={g.slug === slug}
            onClick={() => {
              setSlug(g.slug);
              setStatus(null);
            }}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              g.slug === slug ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            {g.title}
            {!saved[g.slug]!.hero && <span className="ml-1.5 font-normal opacity-70">(no image)</span>}
            {dirty(g.slug) && <span className="ml-1.5" aria-label="(unsaved)">•</span>}
          </button>
        ))}
      </div>

      <Preview label={hero ? "Desktop: drag to move, scroll to zoom" : "Desktop (no image yet: the game's colour shows)"}>
        {hero ? (
          <DragFrame title={current.title} crop={crop} onChange={setCrop}>
            <HeroCard card={card} />
          </DragFrame>
        ) : (
          <div inert>
            <HeroCard card={card} />
          </div>
        )}
      </Preview>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-5">
          <ImageDrop key={slug} hasCover={Boolean(base.hero)} picked={image?.file ?? null} onPick={pick} hint="PNG, JPEG, WebP or AVIF, under 5 MB. Wide images work best (about 2200 × 600); it's saved as WebP." />

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-sm font-semibold">Where it came from</legend>
            <Field label="Alt text" hint="What the image shows, e.g. “Mario and Yoshi on the world map”.">
              {(id) => <Input id={id} value={form.alt} onChange={(e) => setField("alt", e.target.value)} />}
            </Field>
            <Field label="Source URL" hint="The page you got it from. Only our own art may leave it blank.">
              {(id) => <Input id={id} type="url" inputMode="url" placeholder="https://" value={form.source} onChange={(e) => setField("source", e.target.value)} />}
            </Field>
            <Field label="Owner" hint="Who owns the art, e.g. Nintendo (or Jan for your own).">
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

          {hero && (
            <div className="flex flex-col gap-3">
              <Slider label="Zoom" value={crop.zoom} min={COVER_ZOOM_MIN} max={COVER_ZOOM_MAX} step={0.01} format={(v) => `${v.toFixed(2)}×`} onChange={(zoom) => setCrop({ ...crop, zoom })} />
              <Slider label="Left – right" value={crop.x} min={0} max={100} step={0.5} format={(v) => `${Math.round(v)}%`} onChange={(x) => setCrop({ ...crop, x })} />
              <Slider label="Top – bottom" value={crop.y} min={0} max={100} step={0.5} format={(v) => `${Math.round(v)}%`} onChange={(y) => setCrop({ ...crop, y })} />
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={saving || !dirty(slug) || !hero}>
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
            {hero && (
              <Button variant="ghost" onClick={() => setCrop(DEFAULT_HERO_CROP)}>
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

        {/* The phone frame is close to square, so check the focal point holds there too. */}
        <Preview label="Phone">
          <div className="w-[358px] max-w-full" inert>
            <HeroCard card={card} />
          </div>
        </Preview>
      </div>
    </div>
  );
}

function sameDetails(a: CoverDetails, b: CoverDetails): boolean {
  return a.alt === b.alt && a.source === b.source && a.owner === b.owner && a.license === b.license;
}

function sameCrop(a: HeroCrop, b: HeroCrop): boolean {
  return a.x === b.x && a.y === b.y && a.zoom === b.zoom;
}

/**
 * Wraps the real (inert) desktop card: dragging moves the picture with the
 * pointer (the focal point moves the other way), the wheel zooms.
 */
function DragFrame({ title, crop, onChange, children }: { title: string; crop: HeroCrop; onChange: (crop: HeroCrop) => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; crop: HeroCrop } | null>(null);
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

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="application"
      aria-label={`${title} hero image. Drag or use the arrow keys to move it, scroll or + and − to zoom.`}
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
        onChange({ ...start.crop, x: start.crop.x - dx / start.crop.zoom, y: start.crop.y - dy / start.crop.zoom });
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 10 : 1;
        const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (move[e.key]) {
          e.preventDefault();
          const [dx, dy] = move[e.key]!;
          onChange({ ...crop, x: crop.x - dx, y: crop.y - dy });
        } else if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          onChange({ ...crop, zoom: crop.zoom + 0.05 });
        } else if (e.key === "-") {
          e.preventDefault();
          onChange({ ...crop, zoom: crop.zoom - 0.05 });
        }
      }}
    >
      <div inert className="pointer-events-none">
        {children}
      </div>
    </div>
  );
}
