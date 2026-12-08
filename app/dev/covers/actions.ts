"use server";

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { registry } from "@/data/games/registry";
import { coverCropSchema, normalizeCrop, type CoverCrop } from "@/lib/games/cover";
import { addCoverToRegistry, buildCoverItem, coverDetailsSchema, coverFileName, setArtCover } from "@/lib/games/cover-image";
import { COVER_IMAGE_MAX_BYTES, COVER_IMAGE_TYPES } from "@/lib/games/import";
import { getGame } from "@/lib/games/load";
import { optimizeCover } from "@/lib/games/optimize-cover";
import type { ArtItem } from "@/lib/games/schema";
import { validateRegistry } from "@/lib/games/validate";

export type SaveCoverResult =
  | { ok: true; crop: CoverCrop; item: ArtItem; src: string; files: string[] }
  | { ok: false; problems: string[] };

/**
 * The cover tool's Save (/dev/covers): adds or replaces a game's cover image
 * (`public/games/<slug>/cover-<hash>.webp`), its art.ts `cover` entry (where it
 * came from), and its crop (`cover.json`, plus the registry line for a game's
 * first cover). Whatever was dropped is saved as a small WebP (`optimizeCover`).
 * The files then go through a PR like any other content change.
 * Only under `pnpm dev`: a deployed site never writes files.
 *
 * Form fields: `slug`, `crop` (JSON), `alt`, `source`, `owner`, `license`, and
 * `image` (optional when the game already has a cover).
 */
export async function saveCover(form: FormData): Promise<SaveCoverResult> {
  if (process.env.NODE_ENV !== "development") return fail("The cover tool only saves under pnpm dev.");

  // Paths are built from the registered game's own slug, never the form's.
  const game = getGame(String(form.get("slug") ?? ""));
  const entry = game && registry.find((e) => e.game.slug === game.slug);
  if (!game || !entry) return fail("No such game.");
  const slug = game.slug;

  let crop: CoverCrop;
  try {
    const parsed = coverCropSchema.safeParse(JSON.parse(String(form.get("crop") ?? "")));
    if (!parsed.success) return fail("That crop isn't valid.");
    crop = normalizeCrop(parsed.data);
  } catch {
    return fail("That crop isn't valid.");
  }

  const details = coverDetailsSchema.safeParse({
    alt: form.get("alt"),
    source: String(form.get("source") ?? "").trim(),
    owner: form.get("owner"),
    license: form.get("license"),
  });
  if (!details.success) return { ok: false, problems: details.error.issues.map((i) => i.message) };

  // The image: a new one, or the one the game already has.
  const previous = entry.art.cover;
  const image = form.get("image");
  let upload: { file: string; bytes: Buffer } | null = null;
  if (image instanceof File && image.size > 0) {
    const ext = COVER_IMAGE_TYPES[image.type as keyof typeof COVER_IMAGE_TYPES];
    if (!ext) return fail(`Use a PNG, JPEG, WebP or AVIF image (got ${image.type || "an unknown type"}).`);
    if (image.size > COVER_IMAGE_MAX_BYTES) return fail("Keep the image under 5 MB (a small copy is plenty).");
    // Saved small: WebP, at most 1000px (lib/games/optimize-cover.ts).
    let bytes: Buffer;
    try {
      bytes = (await optimizeCover(Buffer.from(await image.arrayBuffer()))).bytes;
    } catch {
      return fail("That image couldn't be read. Try another copy (PNG, JPEG, WebP or AVIF).");
    }
    upload = { file: coverFileName(createHash("sha256").update(bytes).digest("hex"), "webp"), bytes };
  } else if (!previous) {
    return fail(`${game.title} has no cover yet: choose an image.`);
  }
  const file = upload?.file ?? previous!.file;

  const built = buildCoverItem(file, details.data);
  if (!built.ok) return built;
  const item = built.item;

  // Every file's new text first: if anything is off, nothing is written.
  const artPath = `data/games/${slug}/art.ts`;
  const registryPath = "data/games/registry.ts";
  const artBefore = await readFile(repo(artPath), "utf8");
  const registryBefore = await readFile(repo(registryPath), "utf8");
  let artAfter: string;
  let registryAfter: string;
  try {
    artAfter = setArtCover(artBefore, item);
    registryAfter = addCoverToRegistry(registryBefore, slug);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }

  // Everything data:validate checks about this game, with the new cover in place.
  const imagePublicPath = `games/${slug}/${file}`;
  const problems = validateRegistry(
    registry.map((e) => (e.game.slug === slug ? { ...e, art: { ...e.art, cover: item }, cover: crop } : e)),
    (publicPath) => (upload && publicPath === imagePublicPath ? true : existsSync(repo(`public/${publicPath}`))),
  );
  const ours = new RegExp(`^${slug}(?: art| cover\\.json)?: `);
  const ourProblems = problems.filter((p) => ours.test(p)).map((p) => p.replace(ours, ""));
  if (ourProblems.length > 0) return { ok: false, problems: ourProblems };

  const written: string[] = [];
  if (upload) {
    const imagePath = `public/${imagePublicPath}`;
    await mkdir(repo(`public/games/${slug}`), { recursive: true });
    await writeFile(repo(imagePath), upload.bytes);
    written.push(imagePath);
  }
  if (artAfter !== artBefore) {
    await writeFile(repo(artPath), artAfter, "utf8");
    written.push(artPath);
  }
  const cropPath = `data/games/${slug}/cover.json`;
  const cropText = `${JSON.stringify(crop, null, 2)}\n`;
  const cropBefore = existsSync(repo(cropPath)) ? await readFile(repo(cropPath), "utf8") : null;
  if (cropText !== cropBefore) {
    await writeFile(repo(cropPath), cropText, "utf8");
    written.push(cropPath);
  }
  // Last, so the registry only imports cover.json once it exists.
  if (registryAfter !== registryBefore) {
    await writeFile(repo(registryPath), registryAfter, "utf8");
    written.push(registryPath);
  }
  // The replaced image, once nothing points at it. Only cover files, only in this game's folder.
  if (upload && previous && previous.file !== file && /^cover[a-z0-9._-]*$/.test(previous.file)) {
    const old = `public/games/${slug}/${previous.file}`;
    if (existsSync(repo(old))) {
      await unlink(repo(old));
      written.push(`${old} (deleted)`);
    }
  }

  return { ok: true, crop, item, src: `/${imagePublicPath}`, files: written };
}

function repo(path: string): string {
  return join(process.cwd(), path);
}

function fail(problem: string): { ok: false; problems: string[] } {
  return { ok: false, problems: [problem] };
}
