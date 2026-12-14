import { z } from "zod";

import type { CoverImageExt } from "@/lib/games/import";
import { registryName } from "@/lib/games/import";
import { artItemSchema, type ArtItem } from "@/lib/games/schema";

/**
 * Adding or replacing a game's cover image with the cover tool (/dev/covers,
 * dev only). Pure: the server action reads and writes the disk.
 *
 * A new image is saved as `cover-<hash>.<ext>`, named after its contents, so a
 * replaced cover never shows the old picture: Next's image optimizer caches by
 * URL (4 hours in Next 16, with no way to clear it) and so do browsers.
 */

/** What the tool's form edits: the art manifest's `cover` entry, minus the file name. */
export const coverDetailsSchema = z.strictObject({
  alt: z.string().trim().min(1, "Describe the image (alt text)"),
  source: z.union([z.literal(""), z.url("Source: paste the page the image came from (a full URL)")]),
  owner: z.string().trim().min(1, "Owner: who owns the art (e.g. Nintendo)"),
  license: artItemSchema.shape.license,
});

export type CoverDetails = z.infer<typeof coverDetailsSchema>;

export const EMPTY_COVER_DETAILS: CoverDetails = { alt: "", source: "", owner: "", license: "official-unlicensed" };

export function coverDetailsOf(item: ArtItem | undefined): CoverDetails {
  if (!item) return EMPTY_COVER_DETAILS;
  return { alt: item.alt, source: item.source ?? "", owner: item.owner, license: item.license };
}

/** The image's file name, from a hash of its bytes (any hex digest). */
export function coverFileName(hexDigest: string, ext: CoverImageExt): string {
  return imageFileName("cover", hexDigest, ext);
}

/** `<kind>-<hash>.<ext>`: a cover, a platinum hero image (/dev/heroes) or an achievement card (/dev/cards). */
export function imageFileName(kind: "cover" | "hero" | "card", hexDigest: string, ext: CoverImageExt): string {
  return `${kind}-${hexDigest.slice(0, 10).toLowerCase()}.${ext}`;
}

/** The art manifest entry to save, or the problems with it. */
export function buildCoverItem(file: string, details: CoverDetails): { ok: true; item: ArtItem } | { ok: false; problems: string[] } {
  const item = {
    file,
    alt: details.alt.trim(),
    ...(details.source ? { source: details.source.trim() } : {}),
    owner: details.owner.trim(),
    license: details.license,
  };
  const parsed = artItemSchema.safeParse(item);
  if (!parsed.success) return { ok: false, problems: parsed.error.issues.map((i) => i.message) };
  return { ok: true, item: parsed.data };
}

/** The art manifest entries the image tools write: `cover`, `hero`, or an achievement card (`card-<achievement id>`, lib/games/cards.ts). */
export type ArtImageKey = "cover" | "hero" | `card-${string}`;

function commentFor(key: ArtImageKey): string {
  if (key === "cover") return `  // Home page box art (see docs/themes.md, "Cover art"); how it's cropped is in cover.json.`;
  if (key === "hero") return `  // Platinum hero image on profiles (see docs/themes.md, "Showcase"); how it's framed is in data/heroes.json.`;
  return `  // Achievement card on profiles (see docs/themes.md, "Showcase"), added with /dev/cards.`;
}

/** How a key is written in art.ts: bare when it's a plain identifier, quoted otherwise (`"card-smw-ach-…"`). */
function keyText(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

/**
 * A game's art.ts with its `cover` entry replaced (or added at the top of the
 * manifest). Other entries are left as they are. Throws when the file isn't in
 * the shape our art manifests have, so nothing is written.
 */
export function setArtCover(source: string, item: ArtItem): string {
  return setArtImage(source, "cover", item);
}

/** Like `setArtCover`, for any entry the image tools write (`cover`, `hero`, `card-…`). */
export function setArtImage(source: string, key: ArtImageKey, item: ArtItem): string {
  const block = [
    `  ${keyText(key)}: {`,
    ...Object.entries(item).map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`),
    "  },",
  ];
  const lines = source.split("\n");

  const start = lines.findIndex((l) => l === `  ${keyText(key)}: {`);
  if (start !== -1) {
    const end = lines.findIndex((l, i) => i > start && l === "  },");
    if (end === -1) throw new Error(`art.ts: can't find the end of the ${key} entry`);
    lines.splice(start, end - start + 1, ...block);
    return lines.join("\n");
  }

  const open = lines.findIndex((l) => /^const art: ArtManifest = \{\s*(\};)?\s*$/.test(l));
  if (open === -1) throw new Error("art.ts isn't in the shape the image tools expect (no `const art: ArtManifest = {` line)");
  if (lines[open]!.includes("};")) {
    lines.splice(open, 1, "const art: ArtManifest = {", commentFor(key), ...block, "};");
  } else {
    lines.splice(open + 1, 0, commentFor(key), ...block);
  }
  return lines.join("\n");
}

/**
 * A game's art.ts without one entry the image tools wrote (and the tool's
 * comment line right above it). Unchanged when there's no such entry. Throws
 * when the entry isn't in the shape the tools write, so nothing is written.
 */
export function removeArtImage(source: string, key: ArtImageKey): string {
  const lines = source.split("\n");
  const start = lines.findIndex((l) => l === `  ${keyText(key)}: {`);
  if (start === -1) return source;
  const end = lines.findIndex((l, i) => i > start && l === "  },");
  if (end === -1) throw new Error(`art.ts: can't find the end of the ${key} entry`);
  const from = start > 0 && lines[start - 1] === commentFor(key) ? start - 1 : start;
  lines.splice(from, end - from + 1);
  return lines.join("\n");
}

/**
 * data/games/registry.ts with the game's cover.json imported and passed as its
 * `cover`. Unchanged when the game already has one. Throws when the game's line
 * isn't in the shape the import tool writes.
 */
export function addCoverToRegistry(source: string, slug: string): string {
  const name = registryName(slug);
  const lines = source.split("\n");
  const entry = lines.findIndex((l) => l.trimStart().startsWith(`{ game: ${name}, `));
  if (entry === -1) throw new Error(`data/games/registry.ts has no line for ${slug}`);
  if (lines[entry]!.includes("cover:")) return source;

  const art = `art: ${name}Art`;
  if (!lines[entry]!.includes(`${art} }`)) throw new Error(`data/games/registry.ts: ${slug}'s line isn't in the expected shape`);
  lines[entry] = lines[entry]!.replace(`${art} }`, `${art}, cover: ${name}Cover as CoverCrop }`);

  const artImport = lines.findIndex((l) => l === `import ${name}Art from "@/data/games/${slug}/art";`);
  if (artImport === -1) throw new Error(`data/games/registry.ts: can't find ${slug}'s art import`);
  lines.splice(artImport + 1, 0, `import ${name}Cover from "@/data/games/${slug}/cover.json";`);
  return lines.join("\n");
}
