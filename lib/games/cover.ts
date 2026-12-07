import type { CSSProperties } from "react";
import { z } from "zod";

/**
 * How a game's cover sits in its frame (the home page's box-art tiles and
 * Spotlight, both 3:4). Saved per game in `data/games/<slug>/cover.json` by the
 * crop tool at /dev/covers (dev only). See docs/themes.md, "Cover art".
 *
 * - `fit: "cover"` fills the frame and crops what doesn't fit.
 * - `fit: "contain"` shows the whole cover over a blurred copy of itself:
 *   for covers that aren't portrait (Super Mario World's SNES box is wide).
 * - `x` / `y` (0–100) are the focal point: where the image sits in the frame,
 *   and the point it zooms around.
 * - `zoom` (1–4) scales the image up from that point.
 */
export const COVER_ZOOM_MIN = 1;
export const COVER_ZOOM_MAX = 4;

export const coverCropSchema = z.strictObject({
  fit: z.enum(["cover", "contain"]),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  zoom: z.number().min(COVER_ZOOM_MIN).max(COVER_ZOOM_MAX),
});

export type CoverCrop = z.infer<typeof coverCropSchema>;

export const DEFAULT_COVER_CROP: CoverCrop = { fit: "cover", x: 50, y: 50, zoom: 1 };

/** The cover frame's shape: a portrait box, like a game case. */
export const COVER_ASPECT = "3 / 4";

/** Inline styles for the <img> inside the frame (which is `position: relative; overflow: hidden`). */
export function coverImageStyle(crop: CoverCrop): CSSProperties {
  const origin = `${round(crop.x)}% ${round(crop.y)}%`;
  return {
    objectFit: crop.fit,
    objectPosition: origin,
    transformOrigin: origin,
    transform: crop.zoom === 1 ? undefined : `scale(${round(crop.zoom)})`,
  };
}

/** Rounds to two decimals, so saved files and styles stay tidy. */
export function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Clamps and rounds a crop, e.g. after a drag that overshoots. */
export function normalizeCrop(crop: CoverCrop): CoverCrop {
  const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
  return {
    fit: crop.fit,
    x: round(clamp(crop.x, 0, 100)),
    y: round(clamp(crop.y, 0, 100)),
    zoom: round(clamp(crop.zoom, COVER_ZOOM_MIN, COVER_ZOOM_MAX)),
  };
}
