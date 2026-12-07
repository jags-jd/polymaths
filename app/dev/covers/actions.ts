"use server";

import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { coverCropSchema, normalizeCrop, type CoverCrop } from "@/lib/games/cover";
import { getCover, getGame } from "@/lib/games/load";

export type SaveCoverResult = { ok: true; crop: CoverCrop; file: string } | { ok: false; error: string };

/**
 * The crop tool's Save (/dev/covers): writes `data/games/<slug>/cover.json`
 * in the repo, which then goes through a PR like any other content change.
 * Only under `pnpm dev`: a deployed site never writes files.
 */
export async function saveCoverCrop(slug: string, crop: unknown): Promise<SaveCoverResult> {
  if (process.env.NODE_ENV !== "development") return { ok: false, error: "The crop tool only saves under pnpm dev." };

  // The path is built from the registered game's own slug, never the argument.
  const game = getGame(slug);
  if (!game) return { ok: false, error: `No game "${slug}".` };
  if (!getCover(game)) return { ok: false, error: `${game.title} has no cover in its art.ts.` };

  const parsed = coverCropSchema.safeParse(crop);
  if (!parsed.success) return { ok: false, error: "That crop isn't valid." };

  const clean = normalizeCrop(parsed.data);
  const file = `data/games/${game.slug}/cover.json`;
  await writeFile(join(process.cwd(), file), `${JSON.stringify(clean, null, 2)}\n`, "utf8");
  return { ok: true, crop: clean, file };
}
