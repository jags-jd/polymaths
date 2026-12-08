"use server";

import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { TRACKABLE_ICON_KEYS } from "@/components/checklist/layout/TrackableIcon";
import { registry } from "@/data/games/registry";
import {
  addToRegistry,
  checkImport,
  COVER_IMAGE_MAX_BYTES,
  COVER_IMAGE_TYPES,
  coverImagePath,
  importFiles,
  type CoverImageExt,
  type ImportCheck,
  type ImportSummary,
} from "@/lib/games/import";
import { optimizeCover } from "@/lib/games/optimize-cover";

/**
 * The game import tool's actions (/dev/import). Check reads nothing but the
 * form; Create checks again, then writes the game's files into the repo, which
 * then go through a PR like any other content change. Only under `pnpm dev`:
 * a deployed site never writes files.
 */

export type ImportCheckView =
  | { ok: true; summary: ImportSummary; warnings: string[]; files: string[] }
  | { ok: false; problems: string[]; warnings: string[] };

export type ImportCreateResult = { ok: true; slug: string; files: string[] } | { ok: false; problems: string[] };

const NOT_DEV = "The import tool only works under pnpm dev.";
const root = () => process.cwd();

export async function checkGameImport(form: FormData): Promise<ImportCheckView> {
  if (process.env.NODE_ENV !== "development") return { ok: false, problems: [NOT_DEV], warnings: [] };
  const result = await runCheck(form);
  if (!result.ok) return result;
  const { plan } = result;
  const image = coverImagePath(plan);
  const files = [...importFiles(plan, today()).map((f) => f.path), ...(image ? [image] : []), "data/games/registry.ts (adds the game)"];
  return { ok: true, summary: plan.summary, warnings: plan.warnings, files };
}

export async function createGameImport(form: FormData): Promise<ImportCreateResult> {
  if (process.env.NODE_ENV !== "development") return { ok: false, problems: [NOT_DEV] };
  const result = await runCheck(form);
  if (!result.ok) return { ok: false, problems: result.problems };
  const { plan } = result;

  // Registry edit first (in memory): if its shape is unexpected, nothing is written.
  const registryPath = join(root(), "data/games/registry.ts");
  let nextRegistry: string;
  try {
    nextRegistry = addToRegistry(await readFile(registryPath, "utf8"), plan.game.slug, plan.crop !== null);
  } catch (error) {
    return { ok: false, problems: [error instanceof Error ? error.message : String(error)] };
  }

  // The cover, made small (lib/games/optimize-cover.ts), also before anything is written.
  const imagePath = coverImagePath(plan);
  const image = form.get("image");
  let imageBytes: Buffer | null = null;
  if (imagePath && image instanceof File) {
    try {
      imageBytes = (await optimizeCover(Buffer.from(await image.arrayBuffer()))).bytes;
    } catch {
      return { ok: false, problems: ["Cover image: it couldn't be read. Try another copy (PNG, JPEG, WebP or AVIF)"] };
    }
  }

  const written: string[] = [];
  for (const file of importFiles(plan, today())) {
    await writeRepoFile(file.path, file.content);
    written.push(file.path);
  }
  if (imagePath && imageBytes) {
    await writeRepoFile(imagePath, imageBytes);
    written.push(imagePath);
  }
  // Last, so the site only picks the game up once all its files are there.
  await writeFile(registryPath, nextRegistry, "utf8");
  written.push("data/games/registry.ts");

  return { ok: true, slug: plan.game.slug, files: written };
}

async function runCheck(form: FormData): Promise<ImportCheck> {
  const json = form.get("json");
  if (typeof json !== "string" || json.trim() === "") return { ok: false, problems: ["Drop a .json file first"], warnings: [] };

  let imageExt: CoverImageExt | null = null;
  const image = form.get("image");
  if (image instanceof File && image.size > 0) {
    const ext = COVER_IMAGE_TYPES[image.type as keyof typeof COVER_IMAGE_TYPES];
    if (!ext) return { ok: false, problems: [`Cover image: use PNG, JPEG, WebP or AVIF (got ${image.type || "an unknown type"})`], warnings: [] };
    if (image.size > COVER_IMAGE_MAX_BYTES) return { ok: false, problems: ["Cover image: keep it under 5 MB (a small copy is plenty)"], warnings: [] };
    // Any accepted type is saved as a small WebP (lib/games/optimize-cover.ts).
    imageExt = "webp";
  }

  return checkImport(json, imageExt, {
    registry,
    exists: (repoPath) => existsSync(join(root(), repoPath)),
    knownIcons: new Set(TRACKABLE_ICON_KEYS),
  });
}

async function writeRepoFile(repoPath: string, content: string | Buffer): Promise<void> {
  const full = join(root(), repoPath);
  await mkdir(dirname(full), { recursive: true });
  // `wx`: never overwrite a file that appeared since the check.
  await writeFile(full, content, typeof content === "string" ? { encoding: "utf8", flag: "wx" } : { flag: "wx" });
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}
