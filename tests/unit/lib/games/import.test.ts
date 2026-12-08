import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { TRACKABLE_ICON_KEYS } from "@/components/checklist/layout/TrackableIcon";
import { addToRegistry, checkImport, importFiles, registryName, tsValue, type ImportContext } from "@/lib/games/import";
import { gameSchema } from "@/lib/games/schema";
import { clone, fixtureGame, otherGame } from "@/tests/unit/fixtures/games";

const research = { sources: [{ title: "Fixture wiki", url: "https://example.com/wiki" }] };
const cover = { source: "https://example.com/cover.png", owner: "Fixture Co", alt: "Fixture Quest cover" };

const ctx = (over: Partial<ImportContext> = {}): ImportContext => ({
  registry: [{ game: otherGame, art: {} }],
  exists: () => false,
  knownIcons: new Set(TRACKABLE_ICON_KEYS),
  ...over,
});

/** The fixture game without entry images (an import has no art but its cover). */
function importable() {
  const game = clone(fixtureGame);
  for (const section of game.sections) {
    for (const entry of [...section.entries, ...(section.extras ?? []).flatMap((g) => g.entries)]) delete (entry as { image?: string }).image;
  }
  return game;
}

const json = (extra: Record<string, unknown> = {}) => JSON.stringify({ ...importable(), research, ...extra });

describe("checkImport", () => {
  it("accepts a valid game and summarises it", () => {
    const result = checkImport(json(), null, ctx());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.plan.summary.slug).toBe("fixture-quest");
    expect(result.plan.summary.sections.map((s) => s.id)).toEqual(fixtureGame.sections.map((s) => s.id));
    expect(result.plan.art).toEqual({});
    expect(result.plan.warnings.some((w) => w.startsWith("No cover"))).toBe(true);
  });

  it("reports bad JSON", () => {
    const result = checkImport("{ nope", null, ctx());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]).toMatch(/^Not valid JSON/);
  });

  it("reports schema problems with their path", () => {
    const game = importable();
    (game.sections[0].entries[0].trackables[1] as { count: number }).count = 40;
    const result = checkImport(JSON.stringify({ ...game, research }), null, ctx());
    expect(result).toMatchObject({ ok: false, problems: ["sections.0.entries.0.trackables.1.count: Pips count must be 2–30"] });
  });

  it("says plainly when a field is an empty string", () => {
    const game = importable();
    (game.sections[0].entries[0] as { note?: string }).note = "";
    const result = checkImport(JSON.stringify({ ...game, research }), null, ctx());
    expect(result).toMatchObject({ ok: false, problems: ['sections.0.entries.0.note: is empty. Leave an optional field out instead of writing ""'] });
  });

  it("warns when entries use a trackable kind as their kind", () => {
    const game = importable();
    game.sections[0].entries[0].kind = "check";
    const result = checkImport(JSON.stringify({ ...game, research }), null, ctx());
    if (!result.ok) throw new Error("expected ok");
    expect(result.plan.warnings.some((w) => w.startsWith("1 entry uses a trackable kind"))).toBe(true);
  });

  it("needs research with sources", () => {
    const result = checkImport(JSON.stringify(importable()), null, ctx());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]).toMatch(/^research: missing/);
  });

  it("never replaces a game on the site", () => {
    const result = checkImport(json(), null, ctx({ registry: [{ game: fixtureGame, art: {} }] }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems[0]).toMatch(/already a game on the site/);
  });

  it("refuses when the game's folder already exists", () => {
    const result = checkImport(json(), null, ctx({ exists: (p) => p === "data/games/fixture-quest" }));
    expect(result).toMatchObject({ ok: false, problems: ["slug: data/games/fixture-quest already exists. Pick another slug, or move it aside first"] });
  });

  it("finds clashes with games on the site (data:validate's checks)", () => {
    const onSite = { ...importable(), slug: "fixture-original" };
    const result = checkImport(json(), null, ctx({ registry: [{ game: onSite, art: {} }] }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems).toContain('idPrefix "fq-" is used by another game');
      expect(result.problems).toContain('ID "fq-meadow" is also used by fixture-original');
    }
  });

  it("logs a cover image's source, and refuses one without", () => {
    const withCover = checkImport(json({ cover }), "png", ctx());
    expect(withCover.ok).toBe(true);
    if (withCover.ok) {
      expect(withCover.plan.art.cover).toMatchObject({ file: "cover.png", license: "official-unlicensed", source: cover.source });
      expect(withCover.plan.crop).toEqual({ fit: "cover", x: 50, y: 50, zoom: 1 });
    }
    const without = checkImport(json(), "png", ctx());
    expect(without.ok).toBe(false);
  });

  it("warns about icons the site doesn't draw", () => {
    const result = checkImport(json(), null, ctx());
    if (!result.ok) throw new Error("expected ok");
    expect(result.plan.warnings).toContain(`Icon "castle" (1 trackable) isn't one the site draws: it shows a plain tick`);
  });
});

describe("importFiles", () => {
  it("writes an index.ts that holds the same game", () => {
    const result = checkImport(json({ cover }), "png", ctx());
    if (!result.ok) throw new Error("expected ok");
    const files = importFiles(result.plan, "2026-12-07");
    expect(files.map((f) => f.path)).toEqual([
      "data/games/fixture-quest/index.ts",
      "data/games/fixture-quest/art.ts",
      "docs/games/fixture-quest.md",
      "data/games/fixture-quest/cover.json",
    ]);
    const index = files[0].content;
    // Evaluate the object literal between `const game = ` and `satisfies Game`.
    const literal = index.slice(index.indexOf("const game = ") + "const game = ".length, index.indexOf(" satisfies Game"));
    const game = new Function(`return (${literal});`)() as unknown;
    expect(gameSchema.parse(game)).toEqual(result.plan.game);
  });
});

describe("tsValue", () => {
  it("round-trips values", () => {
    const value = { id: "x-a", "odd-key": [1, "two", { nested: true }], note: 'say "hi"' };
    expect(new Function(`return (${tsValue(value)});`)()).toEqual(value);
  });
});

describe("addToRegistry", () => {
  const source = readFileSync(join(process.cwd(), "data/games/registry.ts"), "utf8");

  it("adds the imports and a line at the end of the list", () => {
    const next = addToRegistry(source, "hollow-example", true);
    expect(next).toContain('import hollowExample from "@/data/games/hollow-example/index";');
    expect(next).toContain('import hollowExampleCover from "@/data/games/hollow-example/cover.json";');
    expect(next).toMatch(/\{ game: hollowExample, art: hollowExampleArt, cover: hollowExampleCover as CoverCrop \},\n\];/);
  });

  it("leaves out the cover when there isn't one", () => {
    const next = addToRegistry(source, "hollow-example", false);
    expect(next).not.toContain("hollowExampleCover");
    expect(next).toContain("  { game: hollowExample, art: hollowExampleArt },\n];");
  });

  it("names start with a letter", () => {
    expect(registryName("2064-read-only-memories")).toBe("game2064ReadOnlyMemories");
  });
});

describe("docs/game-import-format.md", () => {
  it("lists exactly the icons the site draws", () => {
    const doc = readFileSync(join(process.cwd(), "docs/game-import-format.md"), "utf8");
    const block = doc.split("**`icon`** must be one of these")[1].split("```")[1];
    const listed = block.split(/[\s,]+/).filter(Boolean);
    expect([...listed].sort()).toEqual([...TRACKABLE_ICON_KEYS].sort());
  });
});
