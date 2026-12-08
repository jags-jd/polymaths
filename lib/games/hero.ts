import type { CSSProperties } from "react";
import { z } from "zod";

import { COVER_ZOOM_MAX, COVER_ZOOM_MIN, coverImageStyle, round } from "@/lib/games/cover";

/**
 * A game's platinum hero image: the picture behind a featured **platinum**
 * achievement on a profile's showcase (Jan, 2026-12-08: "Poster", see
 * docs/design/showcase-options.html). Only platinum achievements show it.
 *
 * The image is the art manifest's `hero` entry (`public/games/<slug>/hero-<hash>.webp`);
 * how it sits in the frame is one line per game in `data/heroes.json`, written
 * by the hero tool at /dev/heroes (dev only). The frame is wide on desktop and
 * close to square on phones, so the image always fills it (`object-fit: cover`)
 * around a focal point (`x` / `y`, 0–100), zoomed by `zoom` (1–4).
 */
export const heroCropSchema = z.strictObject({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  zoom: z.number().min(COVER_ZOOM_MIN).max(COVER_ZOOM_MAX),
});

export type HeroCrop = z.infer<typeof heroCropSchema>;

/** `data/heroes.json`: game slug → crop. */
export const heroCropsSchema = z.record(z.string(), heroCropSchema);

export const DEFAULT_HERO_CROP: HeroCrop = { x: 50, y: 50, zoom: 1 };

/** Saved images: WebP, the longest side at most 2200px (the hero is ~1100px wide on desktop, 2× for sharp screens). */
export const HERO_MAX_SIDE = 2200;

/** Inline styles for the <img> filling the hero frame. */
export function heroImageStyle(crop: HeroCrop): CSSProperties {
  return coverImageStyle({ fit: "cover", ...crop });
}

/** Clamps and rounds a crop, e.g. after a drag that overshoots. */
export function normalizeHeroCrop(crop: HeroCrop): HeroCrop {
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
  return { x: round(clamp(crop.x, 0, 100)), y: round(clamp(crop.y, 0, 100)), zoom: round(clamp(crop.zoom, COVER_ZOOM_MIN, COVER_ZOOM_MAX)) };
}

/** `data/heroes.json` with one game's crop set, keys sorted, ending in a newline. */
export function setHeroCrop(source: string, slug: string, crop: HeroCrop): string {
  const parsed = heroCropsSchema.parse(source.trim() ? JSON.parse(source) : {});
  parsed[slug] = crop;
  const sorted = Object.fromEntries(Object.entries(parsed).sort(([a], [b]) => a.localeCompare(b)));
  return `${JSON.stringify(sorted, null, 2)}\n`;
}
