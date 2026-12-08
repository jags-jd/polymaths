/**
 * pnpm covers:optimize — makes every game's cover image small, the same way the
 * cover tool saves new ones (lib/games/optimize-cover.ts: WebP, at most 1000px).
 *
 * For each cover that isn't already a small WebP: writes `cover-<hash>.webp`,
 * points the game's art.ts `cover` entry at it, and deletes the old file. A
 * cover is left as it is when the WebP would come out bigger. Safe to run
 * again: covers already done are skipped. Commit the changes in a PR.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

import { registry } from "../data/games/registry";
import { coverFileName, setArtCover } from "../lib/games/cover-image";
import { COVER_MAX_SIDE, optimizeCover } from "../lib/games/optimize-cover";

const root = join(__dirname, "..");
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

async function main() {
  let changed = 0;
  for (const { game, art } of registry) {
    const cover = art.cover;
    if (!cover) continue;
    const imagePath = join(root, "public/games", game.slug, cover.file);
    if (!existsSync(imagePath)) {
      console.warn(`${game.slug}: ${cover.file} is missing, skipped`);
      continue;
    }

    const before = await readFile(imagePath);
    const meta = await sharp(before).metadata();
    if (meta.format === "webp" && Math.max(meta.width ?? 0, meta.height ?? 0) <= COVER_MAX_SIDE) {
      console.log(`${game.slug}: already small (${cover.file}, ${kb(before.length)})`);
      continue;
    }

    const after = await optimizeCover(before);
    if (after.bytes.length >= before.length) {
      console.log(`${game.slug}: kept ${cover.file} (${kb(before.length)}); WebP would be ${kb(after.bytes.length)}`);
      continue;
    }

    const file = coverFileName(createHash("sha256").update(after.bytes).digest("hex"), after.ext);
    const artPath = join(root, "data/games", game.slug, "art.ts");
    const artAfter = setArtCover(await readFile(artPath, "utf8"), { ...cover, file });

    await writeFile(join(root, "public/games", game.slug, file), after.bytes);
    await writeFile(artPath, artAfter, "utf8");
    // Only cover files, only in this game's folder (as the cover tool does).
    if (file !== cover.file && /^cover[a-z0-9._-]*$/.test(cover.file)) await unlink(imagePath);

    changed++;
    console.log(
      `${game.slug}: ${cover.file} ${meta.width}x${meta.height} ${kb(before.length)} → ${file} ${after.width}x${after.height} ${kb(after.bytes.length)}`,
    );
  }
  console.log(`covers:optimize: ${changed} cover(s) optimized.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
