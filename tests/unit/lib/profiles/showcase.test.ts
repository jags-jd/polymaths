import { describe, expect, it } from "vitest";

import { toProgressMap } from "@/lib/games/progress";
import type { Achievement, Game } from "@/lib/games/schema";
import { checkShowcaseChoice, earnedForShowcase, progressBySlug, resolveShowcase, showcaseCards, type CardOf, type ShowcaseRow } from "@/lib/profiles/showcase";
import { clone, fixtureGame } from "@/tests/unit/fixtures/games";

/**
 * The profile showcase — docs/decisions/2026-12-03-profile-achievements.md and
 * docs/decisions/2026-12-17-gold-card-shelf.md: platinums are featured (up to
 * 4), golds with a card go on the shelf (up to 32), nothing else shows.
 */

const ACH = {
  cave: { id: "fq-ach-cave", name: "Cleared Cave 1", tier: "gold", badge: "skull", when: { done: "fq-cave-1" } },
  caves: { id: "fq-ach-caves", name: "Reached the Caves", tier: "gold", badge: "map", when: { reached: { section: "fq-caves" } } },
  coins6: { id: "fq-ach-coins-6", name: "Every coin", tier: "gold", badge: "coin", when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 6, ladder: "coins" } },
  coins3: { id: "fq-ach-coins-3", name: "3 coins", tier: "gold", badge: "coin", when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 3, ladder: "coins" } },
  boss: { id: "fq-ach-boss", name: "Beat the Meadow Boss", tier: "gold", badge: "skull", when: { done: "fq-meadow-boss" } },
  crown: { id: "fq-ach-crown", name: "Meadow crown", tier: "platinum", badge: "skull", when: { done: "fq-meadow-boss" } },
} satisfies Record<string, Achievement>;

const game = clone(fixtureGame) as Game;
game.achievements = Object.values(ACH);
const games = [game];

// Every gold has a card except "Beat the Meadow Boss".
const CARD = { src: "/games/fq/card-0123456789.webp", alt: "A card" };
const cardOf: CardOf = (_, id) => (id === "fq-ach-boss" || id === "fq-ach-crown" ? null : CARD);

const progress = (entries: Record<string, number>) => new Map([[game.slug, toProgressMap(Object.entries(entries).map(([item_id, value]) => ({ item_id, value })))]]);
const ids = (items: { achievement: Achievement; featured: boolean }[]) => items.map((i) => `${i.achievement.id}${i.featured ? "*" : ""}`);
const rows = (...list: [string, boolean?][]): ShowcaseRow[] => list.map(([achievement_id, featured], i) => ({ achievement_id, position: i + 1, featured: featured ?? false }));

const THREE_COINS = { "fq-meadow-1-coins#1": 1, "fq-meadow-1-coins#2": 1, "fq-meadow-1-coins#3": 1 };
const SIX_COINS = { ...THREE_COINS, "fq-meadow-1-coins#4": 1, "fq-meadow-1-coins#5": 1, "fq-cave-1-coins#1": 1 };
const BOSS = { "fq-meadow-boss-exit": 1 };
const CAVE_DONE = { "fq-cave-1-exit": 1, "fq-cave-1-coins#1": 1, "fq-cave-1-gems": 3 };

const manyGolds = (n: number) => Array.from({ length: n }, (_, i) => ({ ...ACH.boss, id: `fq-ach-boss-${i}` }));

describe("resolveShowcase: the default", () => {
  it("features the first platinum and shelves every gold with a card, in game order", () => {
    expect(ids(resolveShowcase(games, progress({ ...BOSS, ...THREE_COINS, "fq-cave-1-gems": 1 }), [], cardOf))).toEqual(["fq-ach-crown*", "fq-ach-caves", "fq-ach-coins-3"]);
  });

  it("never shows a gold without a card", () => {
    expect(ids(resolveShowcase(games, progress({ ...BOSS, ...THREE_COINS }), []))).toEqual(["fq-ach-crown*"]);
  });

  it("stops the shelf at 32", () => {
    const big = { ...game, achievements: manyGolds(40) };
    expect(resolveShowcase([big], progress(BOSS), [], () => CARD)).toHaveLength(32);
  });

  it("is empty with nothing earned", () => {
    expect(resolveShowcase(games, progress({}), [], cardOf)).toEqual([]);
  });
});

describe("hidden tiers (only gold and platinum show)", () => {
  const mixed = clone(game) as Game;
  const tiers: Record<string, Achievement["tier"]> = { "fq-ach-boss": "bronze", "fq-ach-crown": "bronze", "fq-ach-caves": "silver", "fq-ach-coins-3": "silver" };
  mixed.achievements = mixed.achievements!.map((a) => ({ ...a, tier: tiers[a.id] ?? a.tier }));
  const some = progress({ ...BOSS, ...THREE_COINS, "fq-cave-1-gems": 1 });
  const allCards = () => CARD;

  it("leaves them out of the default, a saved choice and settings", () => {
    expect(resolveShowcase([mixed], some, [], allCards)).toEqual([]);
    expect(resolveShowcase([mixed], some, rows(["fq-ach-boss", true], ["fq-ach-caves"]), allCards)).toEqual([]);
    expect(earnedForShowcase([mixed], some, allCards)).toEqual([]);
    expect(checkShowcaseChoice([mixed], some, [{ id: "fq-ach-boss", featured: false }], allCards)).toMatchObject({ ok: false });
  });

  it("a saved silver ladder step comes back as its gold step once that's earned", () => {
    expect(ids(resolveShowcase([mixed], progress(SIX_COINS), rows(["fq-ach-coins-3"]), allCards))).toEqual(["fq-ach-coins-6"]);
  });
});

describe("resolveShowcase: the player's choice", () => {
  const some = progress({ ...BOSS, ...THREE_COINS, "fq-cave-1-gems": 1 });

  it("keeps their order, featured first", () => {
    expect(ids(resolveShowcase(games, some, rows(["fq-ach-crown", true], ["fq-ach-coins-3"], ["fq-ach-caves"]), cardOf))).toEqual(["fq-ach-crown*", "fq-ach-coins-3", "fq-ach-caves"]);
  });

  it("puts each in the part for its tier, whatever the saved flag says", () => {
    expect(ids(resolveShowcase(games, some, rows(["fq-ach-caves", true], ["fq-ach-crown"]), cardOf))).toEqual(["fq-ach-crown*", "fq-ach-caves"]);
  });

  it("skips a gold without a card (it shows once it has one)", () => {
    expect(resolveShowcase(games, some, rows(["fq-ach-boss"]), cardOf)).toEqual([]);
    expect(ids(resolveShowcase(games, some, rows(["fq-ach-boss"]), () => CARD))).toEqual(["fq-ach-boss"]);
  });

  it("drops what's no longer earned, unknown or retired, and brings it back when earned again", () => {
    const chosen = rows(["fq-ach-cave"], ["fq-ach-nowhere"], ["fq-ach-caves"]);
    expect(ids(resolveShowcase(games, progress({ "fq-cave-1-gems": 1 }), chosen, cardOf))).toEqual(["fq-ach-caves"]);
    expect(ids(resolveShowcase(games, progress(CAVE_DONE), chosen, cardOf))).toEqual(["fq-ach-cave", "fq-ach-caves"]);

    const retired = clone(game) as Game;
    retired.achievements = retired.achievements!.map((a) => (a.id === "fq-ach-caves" ? { ...a, retired: true } : a));
    expect(resolveShowcase([retired], progress({ "fq-cave-1-gems": 1 }), rows(["fq-ach-caves"]), cardOf)).toEqual([]);
  });

  it("shows a pinned ladder step as the highest step earned, once per ladder", () => {
    expect(ids(resolveShowcase(games, progress(SIX_COINS), rows(["fq-ach-coins-3"]), cardOf))).toEqual(["fq-ach-coins-6"]);
    // Progress dropped below the pinned step: the step still earned shows.
    expect(ids(resolveShowcase(games, progress(THREE_COINS), rows(["fq-ach-coins-6"]), cardOf))).toEqual(["fq-ach-coins-3"]);
    expect(ids(resolveShowcase(games, progress(SIX_COINS), rows(["fq-ach-coins-3"], ["fq-ach-coins-6"]), cardOf))).toEqual(["fq-ach-coins-6"]);
  });

  it("doesn't fall back to the default when everything chosen is lost", () => {
    expect(resolveShowcase(games, progress(THREE_COINS), rows(["fq-ach-cave"]), cardOf)).toEqual([]);
  });

  it("keeps to 4 featured and 32 on the shelf", () => {
    const plats = Array.from({ length: 6 }, (_, i) => ({ ...ACH.crown, id: `fq-ach-crown-${i}` }));
    const big = { ...game, achievements: [...plats, ...manyGolds(40)] };
    const shown = resolveShowcase([big], progress(BOSS), rows(...big.achievements.map((a) => [a.id, a.tier === "platinum"] as [string, boolean])), () => CARD);
    expect(shown.filter((s) => s.featured)).toHaveLength(4);
    expect(shown.filter((s) => !s.featured)).toHaveLength(32);
  });
});

describe("showcaseCards", () => {
  const items = resolveShowcase(games, progress({ ...BOSS, "fq-cave-1-gems": 1 }), [], cardOf);

  it("hides spoilers from a viewer who hasn't earned them, never from the owner", () => {
    const visitor = showcaseCards(items, { isOwner: false, progressBySlug: new Map() }, undefined, cardOf);
    expect(visitor.map((c) => [c.id, c.hidden])).toEqual([
      ["fq-ach-crown", false],
      ["fq-ach-caves", true],
    ]);
    const owner = showcaseCards(items, { isOwner: true, progressBySlug: new Map() }, undefined, cardOf);
    expect(owner.every((c) => !c.hidden)).toBe(true);
    const caught = showcaseCards(items, { isOwner: false, progressBySlug: progress({ "fq-cave-1-exit": 1 }) }, undefined, cardOf);
    expect(caught[1]!.hidden).toBe(false);
  });

  it("sends plain data with the game's look, and each shelf card its card", () => {
    const [crown, caves] = showcaseCards(items, { isOwner: true, progressBySlug: new Map() }, undefined, cardOf);
    expect(crown).toMatchObject({ id: "fq-ach-crown", tier: "platinum", gameSlug: game.slug, gameTitle: game.title, featured: true, why: null, card: null });
    expect(crown!.look.mid).toMatch(/^#[0-9A-F]{6}$/);
    expect(caves).toMatchObject({ id: "fq-ach-caves", featured: false, card: CARD });
  });
});

describe("progressBySlug", () => {
  it("splits a player's rows by game", () => {
    const map = progressBySlug([
      { game_slug: "a", item_id: "x", value: 1 },
      { game_slug: "b", item_id: "y", value: 2 },
      { game_slug: "a", item_id: "z", value: 3 },
    ]);
    expect([...map.keys()]).toEqual(["a", "b"]);
    expect(map.get("a")!.get("z")).toBe(3);
  });
});

describe("earnedForShowcase (the settings list)", () => {
  it("lists earned platinums first, then golds with a card; never a gold without one", () => {
    const list = earnedForShowcase(games, progress({ ...BOSS, ...SIX_COINS, "fq-cave-1-gems": 1 }), cardOf);
    expect(list.map((e) => e.achievement.id)).toEqual(["fq-ach-crown", "fq-ach-caves", "fq-ach-coins-6"]);
  });
});

describe("checkShowcaseChoice", () => {
  const earned = progress({ ...BOSS, ...SIX_COINS, "fq-cave-1-gems": 1 });
  const check = (choice: unknown) => checkShowcaseChoice(games, earned, choice, cardOf);

  it("accepts earned achievements in their parts and returns them featured first", () => {
    expect(check([{ id: "fq-ach-caves", featured: false }, { id: "fq-ach-crown", featured: true }])).toEqual({
      ok: true,
      items: [{ id: "fq-ach-crown", featured: true }, { id: "fq-ach-caves", featured: false }],
    });
    expect(check([])).toEqual({ ok: true, items: [] });
  });

  it("features platinums only, and shelves only golds with a card", () => {
    expect(check([{ id: "fq-ach-caves", featured: true }])).toEqual({ ok: false, error: "Only platinum achievements can be featured." });
    expect(check([{ id: "fq-ach-crown", featured: false }])).toEqual({ ok: false, error: "Only gold achievements go on the shelf." });
    expect(check([{ id: "fq-ach-boss", featured: false }])).toEqual({ ok: false, error: '"Beat the Meadow Boss" has no card yet, so it can\'t go on the shelf.' });
  });

  it("refuses what isn't earned, a ladder step below the one earned, unknown IDs and repeats", () => {
    expect(check([{ id: "fq-ach-cave", featured: false }])).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-coins-3", featured: false }])).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-nowhere", featured: false }])).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-caves", featured: false }, { id: "fq-ach-caves", featured: false }])).toEqual({ ok: false, error: "An achievement is in your showcase twice." });
  });

  it("refuses more than 4 featured, more than 32 on the shelf, and anything that isn't the right shape", () => {
    const many = (n: number, featured: boolean) => Array.from({ length: n }, (_, i) => ({ id: `fq-ach-x${i}`, featured }));
    expect(check(many(5, true))).toEqual({ ok: false, error: "Up to 4 featured achievements." });
    expect(check(many(33, false))).toEqual({ ok: false, error: "Up to 32 achievements on the shelf." });
    expect(check(many(37, false))).toEqual({ ok: false, error: "Up to 36 achievements." });
    expect(check([{ id: "Not An ID", featured: false }])).toMatchObject({ ok: false });
    expect(check("nope")).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-caves", featured: false, extra: 1 }])).toMatchObject({ ok: false });
  });
});
