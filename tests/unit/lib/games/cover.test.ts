import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { coverCropSchema, coverImageStyle, DEFAULT_COVER_CROP, normalizeCrop } from "@/lib/games/cover";
import { getCover, listGames } from "@/lib/games/load";

describe("cover crops", () => {
  it("turns a crop into object-fit, a focal point and a zoom around it", () => {
    expect(coverImageStyle({ fit: "contain", x: 25, y: 75.123, zoom: 1.5 })).toEqual({
      objectFit: "contain",
      objectPosition: "25% 75.12%",
      transformOrigin: "25% 75.12%",
      transform: "scale(1.5)",
    });
    expect(coverImageStyle(DEFAULT_COVER_CROP).transform).toBeUndefined();
  });

  it("clamps and rounds what a drag produces", () => {
    expect(normalizeCrop({ fit: "cover", x: -12, y: 140.556, zoom: 0.3 })).toEqual({ fit: "cover", x: 0, y: 100, zoom: 1 });
    expect(normalizeCrop({ fit: "cover", x: 33.3333, y: 50, zoom: 9 })).toEqual({ fit: "cover", x: 33.33, y: 50, zoom: 4 });
  });

  it("refuses unknown keys and out-of-range values", () => {
    expect(coverCropSchema.safeParse({ ...DEFAULT_COVER_CROP, rotate: 5 }).success).toBe(false);
    expect(coverCropSchema.safeParse({ ...DEFAULT_COVER_CROP, x: 101 }).success).toBe(false);
    expect(coverCropSchema.safeParse({ ...DEFAULT_COVER_CROP, fit: "stretch" }).success).toBe(false);
  });

  it("every game has a cover in public/games/<slug>/ with a valid crop", () => {
    for (const game of listGames()) {
      const cover = getCover(game);
      // cover.* (first covers) or cover-<hash>.* (added or replaced with the cover tool).
      expect(cover?.src, game.slug).toMatch(new RegExp(`^/games/${game.slug}/cover(-[0-9a-f]{10})?\\.(png|jpg|webp|avif)$`));
      expect(existsSync(join(process.cwd(), "public", cover!.src)), cover!.src).toBe(true);
      expect(coverCropSchema.safeParse(cover!.crop).success, game.slug).toBe(true);
    }
  });
});
