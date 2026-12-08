import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { addCoverToRegistry, buildCoverItem, coverDetailsOf, coverFileName, setArtCover } from "@/lib/games/cover-image";
import type { ArtItem } from "@/lib/games/schema";

const item: ArtItem = {
  file: "cover-0123456789.jpg",
  alt: "Box art: a \"quoted\" hero",
  source: "https://example.com/cover",
  owner: "Fixture Co",
  license: "official-unlicensed",
};

const emptyArt = [
  `import type { ArtManifest } from "@/lib/games/schema";`,
  "",
  "const art: ArtManifest = {",
  "};",
  "",
  "export default art;",
  "",
].join("\n");

describe("cover image files", () => {
  it("names the image after its contents", () => {
    expect(coverFileName("ABCDEF0123456789FFFF", "webp")).toBe("cover-abcdef0123.webp");
  });

  it("checks the details with the art manifest's rules", () => {
    expect(buildCoverItem("cover-1.png", { alt: " Box ", source: "", owner: "Us", license: "original" })).toEqual({
      ok: true,
      item: { file: "cover-1.png", alt: "Box", owner: "Us", license: "original" },
    });
    const noSource = buildCoverItem("cover-1.png", { alt: "Box", source: "", owner: "Nintendo", license: "official-unlicensed" });
    expect(noSource).toEqual({ ok: false, problems: ["Non-original art must record its source URL"] });
  });

  it("round-trips an art entry into the form's details", () => {
    expect(coverDetailsOf(item)).toEqual({ alt: item.alt, source: item.source, owner: item.owner, license: item.license });
    expect(coverDetailsOf(undefined).alt).toBe("");
  });
});

describe("setArtCover", () => {
  it("adds a cover to an empty manifest", () => {
    const out = setArtCover(emptyArt, item);
    expect(out).toContain('  cover: {\n    file: "cover-0123456789.jpg",\n    alt: "Box art: a \\"quoted\\" hero",');
    expect(out).toContain("// Home page box art");
    expect(out.indexOf("cover: {")).toBeLessThan(out.indexOf("};"));
  });

  it("adds a cover to a one-line empty manifest", () => {
    const out = setArtCover(emptyArt.replace("{\n};", "{};"), item);
    expect(out).toMatch(/const art: ArtManifest = \{\n {2}\/\/ Home page[^\n]*\n {2}cover: \{[\s\S]*\n {2}\},\n\};/);
  });

  it("replaces an existing cover and keeps the other entries", () => {
    const withOther = setArtCover(emptyArt, item).replace("};\n\nexport", '  "boss-a": {\n    file: "boss-a.png",\n  },\n};\n\nexport');
    const out = setArtCover(withOther, { ...item, file: "cover-ffffffffff.png", alt: "New" });
    expect(out).toContain('file: "cover-ffffffffff.png"');
    expect(out).not.toContain("cover-0123456789.jpg");
    expect(out).toContain('"boss-a": {');
    expect(out.match(/cover: \{/g)).toHaveLength(1);
  });

  it("edits every real art.ts", () => {
    for (const slug of ["super-mario-world", "elden-ring", "stellar-blade"]) {
      const source = readFileSync(join(process.cwd(), `data/games/${slug}/art.ts`), "utf8");
      const out = setArtCover(source, item);
      expect(out.match(/\n {2}cover: \{/g)).toHaveLength(1);
      expect(out).toContain(item.file);
    }
  });

  it("refuses a file it doesn't understand", () => {
    expect(() => setArtCover("export default {};", item)).toThrow(/shape/);
  });
});

describe("addCoverToRegistry", () => {
  const registry = [
    `import fixtureQuestArt from "@/data/games/fixture-quest/art";`,
    `import fixtureQuest from "@/data/games/fixture-quest/index";`,
    "",
    "export const registry = [",
    "  { game: other, art: otherArt, cover: otherCover as CoverCrop },",
    "  { game: fixtureQuest, art: fixtureQuestArt },",
    "];",
  ].join("\n");

  it("imports cover.json and passes it as the game's cover", () => {
    const out = addCoverToRegistry(registry, "fixture-quest");
    expect(out).toContain(`import fixtureQuestArt from "@/data/games/fixture-quest/art";\nimport fixtureQuestCover from "@/data/games/fixture-quest/cover.json";`);
    expect(out).toContain("  { game: fixtureQuest, art: fixtureQuestArt, cover: fixtureQuestCover as CoverCrop },");
  });

  it("leaves a game that already has a cover alone", () => {
    const once = addCoverToRegistry(registry, "fixture-quest");
    expect(addCoverToRegistry(once, "fixture-quest")).toBe(once);
  });

  it("refuses a game it can't find", () => {
    expect(() => addCoverToRegistry(registry, "missing-game")).toThrow(/no line/);
  });
});
