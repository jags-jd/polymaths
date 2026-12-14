import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { registry } from "@/data/games/registry";
import { canHaveCard, cardArtKey, cardArtProblems } from "@/lib/games/cards";
import { imageFileName, removeArtImage, setArtImage } from "@/lib/games/cover-image";
import { getCard, getGame } from "@/lib/games/load";
import type { Achievement, ArtItem, Game } from "@/lib/games/schema";
import { validateRegistry } from "@/lib/games/validate";
import { clone, fixtureGame } from "@/tests/unit/fixtures/games";

/** Custom achievement cards (/dev/cards) — lib/games/cards.ts. */

const cardItem: ArtItem = { file: "card-0123456789.webp", alt: "Dragon Coin card", owner: "Jan", license: "original" };

const GOLD: Achievement = { id: "fq-ach-cave", name: "Cleared Cave 1", tier: "gold", badge: "skull", when: { done: "fq-cave-1" } };
const BRONZE: Achievement = { id: "fq-ach-boss", name: "Beat the Meadow Boss", tier: "bronze", badge: "skull", when: { done: "fq-meadow-boss" } };

const game = clone(fixtureGame) as Game;
game.achievements = [GOLD, BRONZE];

describe("which achievements may have a card", () => {
  it("only gold ones that aren't retired", () => {
    expect(canHaveCard(GOLD)).toBe(true);
    expect(canHaveCard(BRONZE)).toBe(false);
    expect(canHaveCard({ ...GOLD, retired: true })).toBe(false);
  });

  it("art.ts names a card after its achievement, and card images like covers", () => {
    expect(cardArtKey("smw-ach-exits-96")).toBe("card-smw-ach-exits-96");
    expect(imageFileName("card", "ABCDEF0123456789", "webp")).toBe("card-abcdef0123.webp");
  });

  it("refuses a card for an achievement the game doesn't have, or one that can't have one", () => {
    expect(cardArtProblems(game, { [cardArtKey(GOLD.id)]: cardItem, cover: cardItem })).toEqual([]);
    expect(cardArtProblems(game, { [cardArtKey("fq-ach-nowhere")]: cardItem })).toEqual([`card "card-fq-ach-nowhere" names achievement "fq-ach-nowhere", which this game doesn't have`]);
    expect(cardArtProblems(game, { [cardArtKey(BRONZE.id)]: cardItem })).toHaveLength(1);
  });

  it("data:validate reports them", () => {
    const problems = validateRegistry([{ game, art: { [cardArtKey(BRONZE.id)]: cardItem } }], () => true);
    expect(problems).toContain(`${game.slug} art: card "card-fq-ach-boss": only gold achievements (not retired) may have a card`);
  });
});

describe("card art entries", () => {
  it("adds a quoted card entry to every real art.ts, replaces it, and removes it again", () => {
    for (const { game: g } of registry) {
      const path = join(process.cwd(), `data/games/${g.slug}/art.ts`);
      const source = readFileSync(path, "utf8");
      const key = cardArtKey(`${g.idPrefix}ach-test`);
      if (source.includes(`"${key}"`)) continue;
      const once = setArtImage(source, key, cardItem);
      expect(once).toContain(`\n  "${key}": {\n    file: "card-0123456789.webp",`);
      expect(once).toContain("// Achievement card on profiles");
      const twice = setArtImage(once, key, { ...cardItem, file: "card-ffffffffff.webp" });
      expect(twice).not.toContain(cardItem.file);
      expect(twice.split(`"${key}": {`)).toHaveLength(2);
      // Removing takes the entry and its comment, and leaves the file as it was.
      expect(removeArtImage(twice, key)).toBe(source);
      expect(removeArtImage(source, key)).toBe(source);
    }
  });

  it("a gold achievement without a card has none, and nor does a game without achievements", () => {
    const smw = getGame("super-mario-world")!;
    const withoutCard = smw.achievements!.find((a) => a.tier === "gold" && !(cardArtKey(a.id) in registry.find((e) => e.game.slug === smw.slug)!.art));
    if (withoutCard) expect(getCard(smw, withoutCard.id)).toBeNull();
    expect(getCard({ slug: "nope", achievements: undefined }, "nope-ach")).toBeNull();
  });
});
