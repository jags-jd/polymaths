"use server";

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { registry } from "@/data/games/registry";
import { CARD_MAX_SIDE, canHaveCard, cardArtKey } from "@/lib/games/cards";
import { buildCoverItem, coverDetailsSchema, imageFileName, removeArtImage, setArtImage } from "@/lib/games/cover-image";
import { COVER_IMAGE_MAX_BYTES, COVER_IMAGE_TYPES } from "@/lib/games/import";
import { getGame } from "@/lib/games/load";
import { optimizeCover } from "@/lib/games/optimize-cover";
import type { Achievement, ArtItem, Game } from "@/lib/games/schema";
import { validateRegistry } from "@/lib/games/validate";

export type SaveCardResult = { ok: true; item: ArtItem; src: string; files: string[] } | { ok: false; problems: string[] };
export type RemoveCardResult = { ok: true; files: string[] } | { ok: false; problems: string[] };

/**
 * The card tool's Save (/dev/cards): adds or replaces a gold achievement's
 * custom card (`public/games/<slug>/card-<hash>.webp`, named after its contents
 * like covers) and its art.ts entry `card-<achievement id>` (where it came
 * from). Whatever was dropped is saved as WebP, the longest side at most
 * CARD_MAX_SIDE. The files then go through a PR. Only under `pnpm dev`.
 *
 * Form fields: `slug`, `achievement`, `alt`, `source`, `owner`, `license`, and
 * `image` (optional when the achievement already has a card).
 */
export async function saveCard(form: FormData): Promise<SaveCardResult> {
  if (process.env.NODE_ENV !== "development") return fail("The card tool only saves under pnpm dev.");

  const found = findAchievement(form);
  if (!found.ok) return found;
  const { game, achievement, entry } = found;
  const slug = game.slug;
  const key = cardArtKey(achievement.id);

  const details = coverDetailsSchema.safeParse({
    alt: form.get("alt"),
    source: String(form.get("source") ?? "").trim(),
    owner: form.get("owner"),
    license: form.get("license"),
  });
  if (!details.success) return { ok: false, problems: details.error.issues.map((i) => i.message) };

  // The image: a new one, or the card the achievement already has.
  const previous = entry.art[key];
  const image = form.get("image");
  let upload: { file: string; bytes: Buffer } | null = null;
  if (image instanceof File && image.size > 0) {
    const ext = COVER_IMAGE_TYPES[image.type as keyof typeof COVER_IMAGE_TYPES];
    if (!ext) return fail(`Use a PNG, JPEG, WebP or AVIF image (got ${image.type || "an unknown type"}).`);
    if (image.size > COVER_IMAGE_MAX_BYTES) return fail("Keep the image under 5 MB.");
    let bytes: Buffer;
    try {
      bytes = (await optimizeCover(Buffer.from(await image.arrayBuffer()), CARD_MAX_SIDE)).bytes;
    } catch {
      return fail("That image couldn't be read. Try another copy (PNG, JPEG, WebP or AVIF).");
    }
    upload = { file: imageFileName("card", createHash("sha256").update(bytes).digest("hex"), "webp"), bytes };
  } else if (!previous) {
    return fail(`“${achievement.name}” has no card yet: choose an image.`);
  }
  const file = upload?.file ?? previous!.file;

  const built = buildCoverItem(file, details.data);
  if (!built.ok) return built;
  const item = built.item;

  // The new art.ts first: if anything is off, nothing is written.
  const artPath = `data/games/${slug}/art.ts`;
  const artBefore = await readFile(repo(artPath), "utf8");
  let artAfter: string;
  try {
    artAfter = setArtImage(artBefore, key, item);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }

  // Everything data:validate checks about this game, with the new card in place.
  const imagePublicPath = `games/${slug}/${file}`;
  const nextRegistry = registry.map((e) => (e.game.slug === slug ? { ...e, art: { ...e.art, [key]: item } } : e));
  const problems = ourProblems(
    slug,
    validateRegistry(nextRegistry, (publicPath) => (upload && publicPath === imagePublicPath ? true : existsSync(repo(`public/${publicPath}`)))),
  );
  if (problems.length > 0) return { ok: false, problems };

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
  // The replaced image, once nothing points at it.
  if (upload && previous && previous.file !== file) written.push(...(await deleteCardFile(slug, previous.file, artAfter)));

  return { ok: true, item, src: `/${imagePublicPath}`, files: written };
}

/** The card tool's Remove: takes the card's art.ts entry and its image away. Form fields: `slug`, `achievement`. */
export async function removeCard(form: FormData): Promise<RemoveCardResult> {
  if (process.env.NODE_ENV !== "development") return fail("The card tool only saves under pnpm dev.");

  const found = findAchievement(form);
  if (!found.ok) return found;
  const { game, achievement, entry } = found;
  const key = cardArtKey(achievement.id);
  const previous = entry.art[key];
  if (!previous) return fail(`“${achievement.name}” has no card.`);

  const artPath = `data/games/${game.slug}/art.ts`;
  const artBefore = await readFile(repo(artPath), "utf8");
  let artAfter: string;
  try {
    artAfter = removeArtImage(artBefore, key);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
  if (artAfter === artBefore) return fail(`art.ts has no "${key}" entry in the shape the card tool writes. Remove it by hand.`);

  await writeFile(repo(artPath), artAfter, "utf8");
  return { ok: true, files: [artPath, ...(await deleteCardFile(game.slug, previous.file, artAfter))] };
}

type Found = { ok: true; game: Game; achievement: Achievement; entry: (typeof registry)[number] } | { ok: false; problems: string[] };

/** Paths are built from the registered game's own slug and achievement ID, never the form's. */
function findAchievement(form: FormData): Found {
  const game = getGame(String(form.get("slug") ?? ""));
  const entry = game && registry.find((e) => e.game.slug === game.slug);
  if (!game || !entry) return fail("No such game.");
  const achievement = game.achievements?.find((a) => a.id === String(form.get("achievement") ?? ""));
  if (!achievement) return fail(`${game.title} has no such achievement.`);
  if (!canHaveCard(achievement)) return fail("Only gold achievements can have a card.");
  return { ok: true, game, achievement, entry };
}

/** Deletes an old card image: only `card-…` files in this game's folder, and only when the new art.ts no longer names it. */
async function deleteCardFile(slug: string, file: string, artAfter: string): Promise<string[]> {
  if (!/^card-[a-z0-9._-]*$/.test(file) || artAfter.includes(JSON.stringify(file))) return [];
  const path = `public/games/${slug}/${file}`;
  if (!existsSync(repo(path))) return [];
  await unlink(repo(path));
  return [`${path} (deleted)`];
}

function ourProblems(slug: string, problems: string[]): string[] {
  const ours = new RegExp(`^${slug}(?: art)?: `);
  return problems.filter((p) => ours.test(p)).map((p) => p.replace(ours, ""));
}

function repo(path: string): string {
  return join(process.cwd(), path);
}

function fail(problem: string): { ok: false; problems: string[] } {
  return { ok: false, problems: [problem] };
}
