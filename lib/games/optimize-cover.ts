import sharp from "sharp";

/**
 * Every cover image is saved small (Jan, 2026-12-08): WebP, the longest side
 * at most 1000px (never enlarged), quality 82. Covers show at up to 200px wide
 * (400px on sharp screens) and zoom up to 4× in the cover tool, so 1000px
 * stays sharp at 2× zoom and keeps each file around 40–120 KB.
 *
 * Used by the cover tool (/dev/covers), the import tool (/dev/import) and
 * `pnpm covers:optimize`. Dev only: sharp is a dev dependency, and a deployed
 * site never writes images.
 */
export const COVER_MAX_SIDE = 1000;
export const COVER_WEBP_QUALITY = 82;

export type OptimizedCover = { bytes: Buffer; ext: "webp"; width: number; height: number };

/** `maxSide`: platinum hero images (/dev/heroes) are wider, up to `HERO_MAX_SIDE`. */
export async function optimizeCover(input: Buffer, maxSide: number = COVER_MAX_SIDE): Promise<OptimizedCover> {
  const { data, info } = await sharp(input)
    // Phone photos are often stored sideways with an EXIF "rotate me" flag.
    .rotate()
    .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
    .webp({ quality: COVER_WEBP_QUALITY, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  return { bytes: data, ext: "webp", width: info.width, height: info.height };
}
