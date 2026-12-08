import { z } from "zod";

import { DEFAULT_COVER_CROP, type CoverCrop } from "@/lib/games/cover";
import { units } from "@/lib/games/progress";
import {
  ACHIEVEMENT_TIERS,
  gameSchema,
  TRACKABLE_KINDS,
  type Achievement,
  type AchievementTier,
  type ArtManifest,
  type Entry,
  type Game,
  type Section,
} from "@/lib/games/schema";
import { validateRegistry, type RegistryInput } from "@/lib/games/validate";

/**
 * The game import tool behind /dev/import (dev only, Jan 2026-12-07): checks a
 * game JSON in the format of docs/game-import-format.md and turns it into the
 * repo files a game is made of. Pure: the caller reads and writes the disk.
 *
 * The JSON is the `Game` object plus two import-only blocks, `cover` (where the
 * box art comes from) and `research` (sources and doubts, for docs/games/<slug>.md).
 */

const text = z.string().trim().min(1);

export const importCoverSchema = z.strictObject({ source: z.url(), owner: text, alt: text });

export const importResearchSchema = z.strictObject({
  edition: text.optional(),
  sources: z
    .array(z.strictObject({ title: text, url: z.url(), usedFor: text.optional() }))
    .min(1, "List the sources the checklist came from"),
  singleSource: z.array(text).optional(),
  openQuestions: z.array(text).optional(),
});

export type ImportCover = z.infer<typeof importCoverSchema>;
export type ImportResearch = z.infer<typeof importResearchSchema>;

/** Cover image types the tool accepts, by MIME type → file extension. */
export const COVER_IMAGE_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif" } as const;
export type CoverImageExt = (typeof COVER_IMAGE_TYPES)[keyof typeof COVER_IMAGE_TYPES];
export const COVER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export type ImportSummary = {
  title: string;
  slug: string;
  idPrefix: string;
  publisher: string;
  platforms: string[];
  theme: Game["theme"];
  accent?: string;
  totalUnits: number;
  sections: { id: string; title: string; label?: string; layout: Section["layout"]; entries: number; units: number; spoilers: number; spoiler: boolean }[];
  goals: number;
  stats: string[];
  achievements: Record<AchievementTier, number>;
  sources: number;
  singleSource: number;
  openQuestions: number;
};

export type ImportPlan = {
  game: Game;
  research: ImportResearch;
  cover: ImportCover | null;
  art: ArtManifest;
  /** cover.json, only when there's a cover image. */
  crop: CoverCrop | null;
  imageExt: CoverImageExt | null;
  summary: ImportSummary;
  warnings: string[];
};

export type ImportCheck = { ok: true; plan: ImportPlan } | { ok: false; problems: string[]; warnings: string[] };

export type ImportContext = {
  /** The games already registered (data/games/registry.ts). */
  registry: RegistryInput;
  /** Whether a repo-relative path exists, e.g. `data/games/hollow-example`. */
  exists: (repoPath: string) => boolean;
  /** Icon keys the shared layouts draw (TRACKABLE_ICON_KEYS). */
  knownIcons: ReadonlySet<string>;
};

/** Checks a game JSON (as text) and, if it's good, plans what to write. */
export function checkImport(json: string, imageExt: CoverImageExt | null, ctx: ImportContext): ImportCheck {
  const problems: string[] = [];
  const warnings: string[] = [];

  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch (error) {
    return { ok: false, problems: [`Not valid JSON: ${error instanceof Error ? error.message : String(error)}`], warnings };
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, problems: ["The file must be one JSON object (the game), not a list or a value"], warnings };
  }

  const { cover: rawCover, research: rawResearch, ...rawGame } = raw as Record<string, unknown>;

  const gameResult = gameSchema.safeParse(rawGame);
  if (!gameResult.success) problems.push(...issues(gameResult.error));

  const researchResult = importResearchSchema.safeParse(rawResearch);
  if (rawResearch === undefined) problems.push("research: missing. Every checklist needs its sources (see “Research rules”)");
  else if (!researchResult.success) problems.push(...issues(researchResult.error, "research"));

  const coverResult = rawCover === undefined ? null : importCoverSchema.safeParse(rawCover);
  if (coverResult && !coverResult.success) problems.push(...issues(coverResult.error, "cover"));

  if (!gameResult.success || !researchResult.success || (coverResult && !coverResult.success)) {
    return { ok: false, problems, warnings };
  }

  const game = gameResult.data;
  const research = researchResult.data;
  const cover = coverResult?.data ?? null;

  // Never overwrite: an existing game's IDs hold players' progress.
  if (ctx.registry.some((r) => (r.game as { slug?: unknown }).slug === game.slug)) {
    problems.push(`slug: "${game.slug}" is already a game on the site. The import tool only adds new games`);
  }
  for (const path of [`data/games/${game.slug}`, `public/games/${game.slug}`, `docs/games/${game.slug}.md`]) {
    if (ctx.exists(path)) problems.push(`slug: ${path} already exists. Pick another slug, or move it aside first`);
  }

  // The cover: an image needs its source logged (art policy); no image is fine for now.
  const art: ArtManifest = {};
  let crop: CoverCrop | null = null;
  if (imageExt && !cover) {
    problems.push("cover: missing. A cover image needs a `cover` block (source, owner, alt) so its source is logged");
  } else if (imageExt && cover) {
    art.cover = { file: `cover.${imageExt}`, alt: cover.alt, source: cover.source, owner: cover.owner, license: "official-unlicensed" };
    crop = DEFAULT_COVER_CROP;
  } else {
    warnings.push(
      cover
        ? "No cover image dropped: the home page shows a placeholder until you add one (the JSON's cover details aren't saved without it)"
        : "No cover: the home page shows a placeholder until you add one",
    );
  }

  // Everything data:validate checks, against the games already on the site.
  const coverFile = imageExt ? `games/${game.slug}/cover.${imageExt}` : null;
  const registryProblems = validateRegistry([...ctx.registry, { game: rawGame, art, cover: crop ?? undefined }], (publicPath) =>
    publicPath === coverFile ? true : ctx.exists(`public/${publicPath}`),
  );
  // Only this game's problems (the new game is labelled with its slug); the rest belong to games already on the site.
  const ours = new RegExp(`^${game.slug}(?: art| cover\\.json)?: `);
  problems.push(...registryProblems.filter((p) => ours.test(p)).map((p) => p.replace(ours, "")));

  if (problems.length > 0) return { ok: false, problems, warnings };

  warnings.push(...gameWarnings(game, ctx.knownIcons));
  return { ok: true, plan: { game, research, cover, art, crop, imageExt, summary: summarize(game, research), warnings } };
}

function gameWarnings(game: Game, knownIcons: ReadonlySet<string>): string[] {
  const warnings: string[] = [];
  const unknown = new Map<string, number>();
  for (const entry of allEntries(game)) {
    for (const t of entry.trackables) if (!knownIcons.has(t.icon)) unknown.set(t.icon, (unknown.get(t.icon) ?? 0) + 1);
  }
  for (const [icon, n] of unknown) {
    warnings.push(`Icon "${icon}" (${n} trackable${n === 1 ? "" : "s"}) isn't one the site draws: it shows a plain tick`);
  }
  // An entry's kind says what it is (boss, fossil, mission): stats and achievements count by it.
  const kindAsTrackable = allEntries(game).filter((e) => (TRACKABLE_KINDS as readonly string[]).includes(e.kind));
  if (kindAsTrackable.length > 0) {
    warnings.push(
      `${kindAsTrackable.length} entr${kindAsTrackable.length === 1 ? "y uses" : "ies use"} a trackable kind ("check", "pips" or "meter") as its kind. ` +
        "An entry's kind should say what it is (boss, fossil, mission), or stats and achievements can't tell entries apart",
    );
  }
  const anySpoiler = game.sections.some((s) => s.spoiler || allSectionEntries(s).some((e) => e.spoiler || e.trackables.some((t) => t.spoiler)));
  if (!anySpoiler) warnings.push("Nothing is marked as a spoiler. Late bosses, endings and post-game areas usually are");
  if (game.stats.length === 0) warnings.push("No stats: the page has no summary tiles");
  if (!game.achievements?.length) warnings.push("No achievements: the game adds nothing to profile showcases");
  // New games use the clean white default unless Jan asks for their own look (2026-12-08).
  if (game.theme !== "default") warnings.push(`Theme "${game.theme}": new games use "default" (clean white) unless Jan asked for this game's own look`);
  if (game.accent) warnings.push(`Accent ${game.accent}: new games use the default ink accent unless Jan asked for this game's own colour`);
  return warnings;
}

function summarize(game: Game, research: ImportResearch): ImportSummary {
  const sections = game.sections.map((s) => {
    const entries = allSectionEntries(s);
    return {
      id: s.id,
      title: s.title,
      label: s.label,
      layout: s.layout,
      entries: entries.length,
      units: entries.reduce((n, e) => n + e.trackables.reduce((m, t) => m + units(t), 0), 0),
      spoilers: entries.filter((e) => e.spoiler).length,
      spoiler: s.spoiler ?? false,
    };
  });
  const achievements = Object.fromEntries(ACHIEVEMENT_TIERS.map((t) => [t, 0])) as Record<AchievementTier, number>;
  for (const a of game.achievements ?? []) achievements[a.tier] += 1;
  return {
    title: game.title,
    slug: game.slug,
    idPrefix: game.idPrefix,
    publisher: game.publisher,
    platforms: game.platforms,
    theme: game.theme,
    accent: game.accent,
    totalUnits: sections.reduce((n, s) => n + s.units, 0),
    sections,
    goals: game.goals?.length ?? 0,
    stats: game.stats.map((s) => s.label),
    achievements,
    sources: research.sources.length,
    singleSource: research.singleSource?.length ?? 0,
    openQuestions: research.openQuestions?.length ?? 0,
  };
}

function allSectionEntries(section: Section): Entry[] {
  return [...section.entries, ...(section.extras ?? []).flatMap((g) => g.entries)];
}

function allEntries(game: Game): Entry[] {
  return [...game.sections.flatMap(allSectionEntries), ...(game.goals ?? [])];
}

function issues(error: z.ZodError, prefix?: string): string[] {
  return error.issues.map((issue) => {
    const path = [prefix, ...issue.path.map(String)].filter(Boolean).join(".");
    // An empty string where text is needed: usually an optional field written as "" (say so plainly).
    const empty = issue.code === "too_small" && issue.origin === "string" && Number(issue.minimum) === 1;
    return `${path || "(top level)"}: ${empty ? 'is empty. Leave an optional field out instead of writing ""' : issue.message}`;
  });
}

// --- Files ---------------------------------------------------------------------

export type ImportFile = { path: string; content: string };

/** The text files a planned import writes (the cover image is written by the caller). */
export function importFiles(plan: ImportPlan, today: string): ImportFile[] {
  const { game } = plan;
  const dir = `data/games/${game.slug}`;
  const files: ImportFile[] = [
    { path: `${dir}/index.ts`, content: renderIndex(game, today) },
    { path: `${dir}/art.ts`, content: renderArt(plan.art) },
    { path: `docs/games/${game.slug}.md`, content: renderDoc(plan, today) },
  ];
  if (game.achievements?.length) files.splice(1, 0, { path: `${dir}/achievements.ts`, content: renderAchievements(game.achievements) });
  if (plan.crop) files.push({ path: `${dir}/cover.json`, content: `${JSON.stringify(plan.crop, null, 2)}\n` });
  return files;
}

/** Where the cover image goes, if there is one. */
export function coverImagePath(plan: ImportPlan): string | null {
  return plan.imageExt ? `public/games/${plan.game.slug}/cover.${plan.imageExt}` : null;
}

/** Keys in the order the hand-written data files use; others keep their place after these. */
const KEY_ORDER = [
  "slug", "id", "name", "title", "kind", "label", "tier", "layout", "icon", "match", "section", "count", "max", "singlePip", "unit",
  "atLeast", "ladder", "why", "badge", "note", "group", "side", "spoiler", "retired", "image", "auto", "when", "trackables",
];

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** A value as a one-line TypeScript literal (unquoted keys where possible). */
export function tsValue(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(tsValue).join(", ")}]`;
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value).filter((k) => (value as Record<string, unknown>)[k] !== undefined);
    const rank = (k: string) => (KEY_ORDER.includes(k) ? KEY_ORDER.indexOf(k) : KEY_ORDER.length);
    keys.sort((a, b) => rank(a) - rank(b));
    if (keys.length === 0) return "{}";
    const body = keys.map((k) => `${IDENTIFIER.test(k) ? k : JSON.stringify(k)}: ${tsValue((value as Record<string, unknown>)[k])}`);
    return `{ ${body.join(", ")} }`;
  }
  return JSON.stringify(value);
}

/** `key: value,` for each given scalar field of an object, on one line. */
function fields(obj: Record<string, unknown>, keys: string[]): string {
  return keys
    .filter((k) => obj[k] !== undefined)
    .map((k) => `${k}: ${tsValue(obj[k])},`)
    .join(" ");
}

function entryLines(entries: readonly Entry[], indent: string): string {
  return entries.map((e) => `${indent}${tsValue(e)},`).join("\n");
}

function renderIndex(game: Game, today: string): string {
  const hasAchievements = Boolean(game.achievements?.length);
  const out: string[] = [];
  out.push(`import type { Game } from "@/lib/games/schema";`, "");
  if (hasAchievements) out.push(`import achievements from "./achievements";`, "");
  out.push(
    "/**",
    ` * ${game.title} (${game.platforms.join(", ")}). Imported from JSON with /dev/import on ${today};`,
    ` * sources, counts, single-source items and open questions are in docs/games/${game.slug}.md.`,
    " * IDs are permanent: never rename or reuse.",
    " */",
    "const game = {",
  );
  for (const key of ["slug", "title", "idPrefix", "publisher", "platforms", "theme", "accent", "skin"] as const) {
    if (game[key] !== undefined) out.push(`  ${key}: ${tsValue(game[key])},`);
  }
  out.push("  sections: [");
  for (const s of game.sections) {
    out.push("  {", `    ${fields(s, ["id", "title", "label", "layout", "spoiler"])}`, "    entries: [", entryLines(s.entries, "      "), "    ],");
    if (s.extras?.length) {
      out.push("    extras: [");
      for (const g of s.extras) {
        out.push("      {", `        ${fields(g, ["id", "title", "layout"])}`, "        entries: [", entryLines(g.entries, "          "), "        ],", "      },");
      }
      out.push("    ],");
    }
    out.push("  },");
  }
  out.push("  ],");
  if (game.goals?.length) out.push("  goals: [", entryLines(game.goals, "    "), "  ],");
  out.push("  stats: [", ...game.stats.map((s) => `    ${tsValue(s)},`), "  ],");
  if (hasAchievements) out.push("  achievements,");
  out.push("} satisfies Game;", "", "export default game;", "");
  return out.join("\n");
}

function renderAchievements(achievements: readonly Achievement[]): string {
  const out: string[] = [
    `import type { Achievement } from "@/lib/games/schema";`,
    "",
    "/**",
    " * Profile achievements (docs/decisions/2026-12-03-profile-achievements.md).",
    " * Imported with /dev/import; hardest first within each tier. Not yet reviewed by Jan.",
    " * IDs are permanent: never rename or reuse.",
    " */",
    "const achievements = [",
  ];
  const tiers = [...ACHIEVEMENT_TIERS].reverse();
  for (const tier of tiers) {
    const list = achievements.filter((a) => a.tier === tier);
    if (list.length === 0) continue;
    out.push(`  // --- ${tier[0].toUpperCase()}${tier.slice(1)} ---`, ...list.map((a) => `  ${tsValue(a)},`), "");
  }
  if (out.at(-1) === "") out.pop();
  out.push("] satisfies Achievement[];", "", "export default achievements;", "");
  return out.join("\n");
}

function renderArt(art: ArtManifest): string {
  const out = [
    `import type { ArtManifest } from "@/lib/games/schema";`,
    "",
    "/**",
    ` * Art manifest — see CLAUDE.md "Art policy". Tiles without art show the themed`,
    " * placeholder; log each image's source here when you add it.",
    " */",
    "const art: ArtManifest = {",
  ];
  if (art.cover) {
    out.push(
      "  // Home page box art (see docs/themes.md, \"Cover art\"); how it's cropped is in cover.json.",
      "  cover: {",
      ...Object.entries(art.cover).map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`),
      "  },",
    );
  }
  out.push("};", "", "export default art;", "");
  return out.join("\n");
}

function renderDoc(plan: ImportPlan, today: string): string {
  const { game, research, summary } = plan;
  const md = (s: string) => s.replace(/\|/g, "\\|");
  const out: string[] = [
    `# ${game.title}`,
    "",
    "| Field | Value |",
    "| ----- | ----- |",
    `| Slug / prefix | \`${game.slug}\` / \`${game.idPrefix}\` |`,
    `| Publisher | ${md(game.publisher)} |`,
    `| Platforms | ${md(game.platforms.join(", "))} |`,
    `| Theme | \`${game.theme}\`${game.accent ? ` (accent \`${game.accent}\`)` : ""} |`,
    `| Skin | ${game.skin ? `\`${game.skin}\`` : "none"} |`,
    `| Imported | ${today}, with /dev/import (not yet reviewed by Jan) |`,
    "",
    "## Scope",
    "",
    research.edition ? `- ${research.edition}` : "- Not stated in the import. Agree it with Jan.",
    "",
    "## Counts",
    "",
    `Data: \`data/games/${game.slug}/index.ts\`. ${summary.totalUnits} units in all.`,
    "",
    "| Section | Layout | Entries | Units | Spoilers |",
    "| ------- | ------ | ------- | ----- | -------- |",
    ...summary.sections.map(
      (s) => `| ${md(s.title)}${s.label ? ` (${md(s.label)})` : ""} | \`${s.layout}\` | ${s.entries} | ${s.units} | ${s.spoiler ? "whole section" : s.spoilers || "none"} |`,
    ),
    "",
    "## Sources",
    "",
    ...research.sources.map((s) => `- [${s.title}](${s.url})${s.usedFor ? `: ${s.usedFor}` : ""}`),
    "",
    "## Single-source items",
    "",
    ...(research.singleSource?.length ? research.singleSource.map((s) => `- ${s}`) : ["None listed."]),
    "",
    "## Open questions",
    "",
    ...(research.openQuestions?.length ? research.openQuestions.map((q, i) => `${i + 1}. ${q}`) : ["None listed."]),
    "",
  ];
  if (game.achievements?.length) {
    out.push(
      "## Achievements",
      "",
      `Hand-picked profile achievements in \`data/games/${game.slug}/achievements.ts\`. Not yet reviewed by Jan.`,
      "",
      "| Name | Tier | Condition |",
      "| ---- | ---- | --------- |",
      ...game.achievements.map((a) => `| ${md(a.name)} | ${a.tier} | ${md(describeCondition(a, game))} |`),
      "",
    );
  }
  return out.join("\n");
}

function describeCondition(a: Achievement, game: Game): string {
  const when = a.when;
  if ("complete" in when) return "The whole game at 100%";
  if ("all" in when) return "Every other achievement";
  if ("done" in when) {
    const entry = allEntries(game).find((e) => e.id === when.done || e.trackables.some((t) => t.id === when.done));
    return `"${entry?.name ?? when.done}" done`;
  }
  if ("reached" in when) {
    const section = game.sections.find((s) => s.id === when.reached.section);
    return `A tick in ${section?.title ?? when.reached.section}${when.reached.group ? ` (${when.reached.group})` : ""}`;
  }
  return `At least ${when.atLeast} of ${tsValue(when.count.match)}${when.ladder ? ` (ladder "${when.ladder}")` : ""}`;
}

// --- Registry ------------------------------------------------------------------

/** The registry's variable name for a slug: `hollow-example` → `hollowExample`. */
export function registryName(slug: string): string {
  const name = slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
  return /^[0-9]/.test(name) ? `game${name[0].toUpperCase()}${name.slice(1)}` : name;
}

/** data/games/registry.ts with the new game's imports and a line at the end of the list. */
export function addToRegistry(source: string, slug: string, hasCover: boolean): string {
  const name = registryName(slug);
  const lines = source.split("\n");

  const lastGameImport = lines.findLastIndex((l) => l.startsWith("import ") && l.includes(`from "@/data/games/`));
  const listStart = lines.findIndex((l) => l.startsWith("export const registry"));
  const listEnd = listStart === -1 ? -1 : lines.findIndex((l, i) => i > listStart && l.trim() === "];");
  if (lastGameImport === -1 || listEnd === -1) throw new Error("data/games/registry.ts isn't in the shape the import tool expects");

  const entry = `  { game: ${name}, art: ${name}Art${hasCover ? `, cover: ${name}Cover as CoverCrop` : ""} },`;
  lines.splice(listEnd, 0, entry);
  const imports = [
    `import ${name}Art from "@/data/games/${slug}/art";`,
    ...(hasCover ? [`import ${name}Cover from "@/data/games/${slug}/cover.json";`] : []),
    `import ${name} from "@/data/games/${slug}/index";`,
  ];
  lines.splice(lastGameImport + 1, 0, ...imports);
  return lines.join("\n");
}
