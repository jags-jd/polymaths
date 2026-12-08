"use server";

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { registry } from "@/data/games/registry";
import { buildCoverItem, coverDetailsSchema, imageFileName, setArtImage } from "@/lib/games/cover-image";
import { HERO_MAX_SIDE, heroCropSchema, normalizeHeroCrop, setHeroCrop, type HeroCrop } from "@/lib/games/hero";
import { COVER_IMAGE_MAX_BYTES, COVER_IMAGE_TYPES } from "@/lib/games/import";
import { getGame } from "@/lib/games/load";
import { optimizeCover } from "@/lib/games/optimize-cover";
import type { ArtItem } from "@/lib/games/schema";
import { heroCropProblems, validateRegistry } from "@/lib/games/validate";

export type SaveHeroResult = { ok: true; crop: HeroCrop; item: ArtItem; src: string; files: string[] } | { ok: false; problems: string[] };

const HEROES_PATH = "data/heroes.json";

/**
 * The hero tool's Save (/dev/heroes): adds or replaces a game's platinum hero
 * image (`public/games/<slug>/hero-<hash>.webp`, named after its contents like
 * covers), its art.ts `hero` entry (where it came from) and its framing (the
 * game's line in `data/heroes.json`). Whatever was dropped is saved as WebP,
 * the longest side at most HERO_MAX_SIDE. The files then go through a PR.
 * Only under `pnpm dev`: a deployed site never writes files.
 *
 * Form fields: `slug`, `crop` (JSON), `alt`, `source`, `owner`, `license`, and
 * `image` (optional when the game already has a hero image).
 */
export async function saveHero(form: FormData): Promise<SaveHeroResult> {
  if (process.env.NODE_ENV !== "development") return fail("The hero tool only saves under pnpm dev.");

  // Paths are built from the registered game's own slug, never the form's.
  const game = getGame(String(form.get("slug") ?? ""));
  const entry = game && registry.find((e) => e.game.slug === game.slug);
  if (!game || !entry) return fail("No such game.");
  const slug = game.slug;

  let crop: HeroCrop;
  try {
    const parsed = heroCropSchema.safeParse(JSON.parse(String(form.get("crop") ?? "")));
    if (!parsed.success) return fail("That framing isn't valid.");
    crop = normalizeHeroCrop(parsed.data);
  } catch {
    return fail("That framing isn't valid.");
  }

  const details = coverDetailsSchema.safeParse({
    alt: form.get("alt"),
    source: String(form.get("source") ?? "").trim(),
    owner: form.get("owner"),
    license: form.get("license"),
  });
  if (!details.success) return { ok: false, problems: details.error.issues.map((i) => i.message) };

  // The image: a new one, or the one the game already has.
  const previous = entry.art.hero;
  const image = form.get("image");
  let upload: { file: string; bytes: Buffer } | null = null;
  if (image instanceof File && image.size > 0) {
    const ext = COVER_IMAGE_TYPES[image.type as keyof typeof COVER_IMAGE_TYPES];
    if (!ext) return fail(`Use a PNG, JPEG, WebP or AVIF image (got ${image.type || "an unknown type"}).`);
    if (image.size > COVER_IMAGE_MAX_BYTES) return fail("Keep the image under 5 MB.");
    let bytes: Buffer;
    try {
      bytes = (await optimizeCover(Buffer.from(await image.arrayBuffer()), HERO_MAX_SIDE)).bytes;
    } catch {
      return fail("That image couldn't be read. Try another copy (PNG, JPEG, WebP or AVIF).");
    }
    upload = { file: imageFileName("hero", createHash("sha256").update(bytes).digest("hex"), "webp"), bytes };
  } else if (!previous) {
    return fail(`${game.title} has no hero image yet: choose one.`);
  }
  const file = upload?.file ?? previous!.file;

  const built = buildCoverItem(file, details.data);
  if (!built.ok) return built;
  const item = built.item;

  // Every file's new text first: if anything is off, nothing is written.
  const artPath = `data/games/${slug}/art.ts`;
  const artBefore = await readFile(repo(artPath), "utf8");
  const heroesBefore = existsSync(repo(HEROES_PATH)) ? await readFile(repo(HEROES_PATH), "utf8") : "{}\n";
  let artAfter: string;
  let heroesAfter: string;
  try {
    artAfter = setArtImage(artBefore, "hero", item);
    heroesAfter = setHeroCrop(heroesBefore, slug, crop);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }

  // Everything data:validate checks about this game, with the new image in place.
  const imagePublicPath = `games/${slug}/${file}`;
  const nextRegistry = registry.map((e) => (e.game.slug === slug ? { ...e, art: { ...e.art, hero: item } } : e));
  const problems = [
    ...validateRegistry(nextRegistry, (publicPath) => (upload && publicPath === imagePublicPath ? true : existsSync(repo(`public/${publicPath}`)))),
    ...heroCropProblems(JSON.parse(heroesAfter), nextRegistry),
  ];
  const ours = new RegExp(`^(?:${slug}(?: art)?|data/heroes\\.json): `);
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
  if (heroesAfter !== heroesBefore) {
    await writeFile(repo(HEROES_PATH), heroesAfter, "utf8");
    written.push(HEROES_PATH);
  }
  // The replaced image, once nothing points at it. Only hero files, only in this game's folder.
  if (upload && previous && previous.file !== file && /^hero[a-z0-9._-]*$/.test(previous.file)) {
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
