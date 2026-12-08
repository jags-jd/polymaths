import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import heroes from "@/data/heroes.json";
import { registry } from "@/data/games/registry";
import trophyArt from "@/data/trophies/art";
import { imageFileName, setArtCover, setArtImage } from "@/lib/games/cover-image";
import { DEFAULT_HERO_CROP, heroImageStyle, normalizeHeroCrop, setHeroCrop } from "@/lib/games/hero";
import { getHero } from "@/lib/games/load";
import type { ArtItem, ArtManifest } from "@/lib/games/schema";
import { trophySrc } from "@/lib/games/trophies";
import { heroCropProblems, trophyArtProblems } from "@/lib/games/validate";

const heroItem: ArtItem = { file: "hero-0123456789.webp", alt: "Mario on the map", source: "https://example.com/hero", owner: "Nintendo", license: "official-unlicensed" };

describe("hero framing", () => {
  it("always fills the frame around the focal point", () => {
    expect(heroImageStyle({ x: 20, y: 70, zoom: 1.5 })).toEqual({ objectFit: "cover", objectPosition: "20% 70%", transformOrigin: "20% 70%", transform: "scale(1.5)" });
    expect(heroImageStyle(DEFAULT_HERO_CROP).transform).toBeUndefined();
  });

  it("clamps and rounds a drag that overshoots", () => {
    expect(normalizeHeroCrop({ x: -4, y: 104.123, zoom: 9 })).toEqual({ x: 0, y: 100, zoom: 4 });
  });

  it("writes one game's line in data/heroes.json, sorted, other games kept", () => {
    const once = setHeroCrop("{}\n", "zelda", { x: 10, y: 20, zoom: 1 });
    const twice = setHeroCrop(once, "mario", { x: 50, y: 50, zoom: 2 });
    expect(JSON.parse(twice)).toEqual({ mario: { x: 50, y: 50, zoom: 2 }, zelda: { x: 10, y: 20, zoom: 1 } });
    expect(Object.keys(JSON.parse(twice))).toEqual(["mario", "zelda"]);
    expect(twice.endsWith("}\n")).toBe(true);
    expect(() => setHeroCrop('{"mario": {"x": 500}}', "zelda", DEFAULT_HERO_CROP)).toThrow();
  });
});

describe("hero art entries", () => {
  it("names hero images like covers", () => {
    expect(imageFileName("hero", "ABCDEF0123456789", "webp")).toBe("hero-abcdef0123.webp");
  });

  it("adds a hero next to the cover in every real art.ts, and replaces it the second time", () => {
    for (const slug of ["super-mario-world", "elden-ring", "stellar-blade"]) {
      const source = readFileSync(join(process.cwd(), `data/games/${slug}/art.ts`), "utf8");
      const once = setArtImage(source, "hero", heroItem);
      expect(once.match(/\n {2}hero: \{/g)).toHaveLength(1);
      expect(once.match(/\n {2}cover: \{/g)).toHaveLength(1);
      expect(once).toContain("// Platinum hero image");
      const twice = setArtImage(once, "hero", { ...heroItem, file: "hero-ffffffffff.webp" });
      expect(twice).not.toContain(heroItem.file);
      expect(twice.match(/\n {2}hero: \{/g)).toHaveLength(1);
      // The cover tool still edits only the cover.
      expect(setArtCover(twice, { ...heroItem, file: "cover-1111111111.webp" })).toContain('file: "hero-ffffffffff.webp"');
    }
  });
});

describe("hero and trophy checks", () => {
  const games: { game: { slug: string }; art: ArtManifest }[] = [
    { game: { slug: "mario" }, art: { hero: heroItem } },
    { game: { slug: "zelda" }, art: {} },
  ];

  it("needs a registered game with a hero entry for each framed game", () => {
    expect(heroCropProblems({ mario: DEFAULT_HERO_CROP }, games)).toEqual([]);
    expect(heroCropProblems({ zelda: DEFAULT_HERO_CROP, metroid: DEFAULT_HERO_CROP }, games)).toEqual([
      'data/heroes.json: zelda is framed, but its art.ts has no "hero" entry',
      'data/heroes.json: "metroid" isn\'t a registered game',
    ]);
    expect(heroCropProblems({ mario: { x: 1 } }, games)[0]).toMatch(/^data\/heroes\.json/);
  });

  it("needs a trophy image for every tier, on disk", () => {
    expect(trophyArtProblems(trophyArt, () => true)).toEqual([]);
    const noGold = Object.fromEntries(Object.entries(trophyArt).filter(([tier]) => tier !== "gold"));
    expect(trophyArtProblems(noGold, () => true)).toEqual(['trophy art: no "gold" trophy']);
    expect(trophyArtProblems(trophyArt, (p) => p !== "trophies/silver.webp")).toEqual(['trophy art: "silver" points to public/trophies/silver.webp, which doesn\'t exist']);
  });

  it("the real data passes", () => {
    expect(heroCropProblems(heroes, registry)).toEqual([]);
    expect(trophySrc("platinum")).toBe("/trophies/platinum.webp");
  });

  it("a game without a hero image has none", () => {
    const withoutHero = registry.find((e) => !e.art.hero);
    if (withoutHero) expect(getHero(withoutHero.game)).toBeNull();
  });
});
