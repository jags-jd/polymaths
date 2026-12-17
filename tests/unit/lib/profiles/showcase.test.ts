import { describe, expect, it } from "vitest";

import { toProgressMap } from "@/lib/games/progress";
import type { Achievement, Game } from "@/lib/games/schema";
import { cardRow, checkShowcaseChoice, earnedForShowcase, progressBySlug, resolveShowcase, showcaseCards, type ShowcaseRow } from "@/lib/profiles/showcase";
import { clone, fixtureGame } from "@/tests/unit/fixtures/games";

/** The profile showcase — docs/decisions/2026-12-03-profile-achievements.md. */

const ACH = {
  cave: { id: "fq-ach-cave", name: "Cleared Cave 1", tier: "gold", badge: "skull", when: { done: "fq-cave-1" } },
  caves: { id: "fq-ach-caves", name: "Reached the Caves", tier: "gold", badge: "map", when: { reached: { section: "fq-caves" } } },
  coins6: { id: "fq-ach-coins-6", name: "Every coin", tier: "gold", badge: "coin", when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 6, ladder: "coins" } },
  coins3: { id: "fq-ach-coins-3", name: "3 coins", tier: "gold", badge: "coin", when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 3, ladder: "coins" } },
  boss: { id: "fq-ach-boss", name: "Beat the Meadow Boss", tier: "gold", badge: "skull", when: { done: "fq-meadow-boss" } },
} satisfies Record<string, Achievement>;

const game = clone(fixtureGame) as Game;
game.achievements = Object.values(ACH);
const games = [game];

const progress = (entries: Record<string, number>) => new Map([[game.slug, toProgressMap(Object.entries(entries).map(([item_id, value]) => ({ item_id, value })))]]);
const ids = (items: { achievement: Achievement; featured: boolean }[]) => items.map((i) => `${i.achievement.id}${i.featured ? "*" : ""}`);
const rows = (...list: [string, boolean?][]): ShowcaseRow[] => list.map(([achievement_id, featured], i) => ({ achievement_id, position: i + 1, featured: featured ?? false }));

const THREE_COINS = { "fq-meadow-1-coins#1": 1, "fq-meadow-1-coins#2": 1, "fq-meadow-1-coins#3": 1 };
const SIX_COINS = { ...THREE_COINS, "fq-meadow-1-coins#4": 1, "fq-meadow-1-coins#5": 1, "fq-cave-1-coins#1": 1 };
const BOSS = { "fq-meadow-boss-exit": 1 };

describe("resolveShowcase: the default", () => {
  it("features the best achievement and shelves the rest, highest tier first", () => {
    expect(ids(resolveShowcase(games, progress({ ...BOSS, ...THREE_COINS, "fq-cave-1-gems": 1 }), []))).toEqual(["fq-ach-caves*", "fq-ach-coins-3", "fq-ach-boss"]);
  });

  it("is empty with nothing earned", () => {
    expect(resolveShowcase(games, progress({}), [])).toEqual([]);
  });
});

describe("hidden tiers (only gold and platinum show)", () => {
  const mixed = clone(game) as Game;
  const tiers: Record<string, Achievement["tier"]> = { "fq-ach-boss": "bronze", "fq-ach-caves": "silver", "fq-ach-coins-3": "silver" };
  mixed.achievements = mixed.achievements!.map((a) => ({ ...a, tier: tiers[a.id] ?? a.tier }));
  const some = progress({ ...BOSS, ...THREE_COINS, "fq-cave-1-gems": 1 });

  it("leaves them out of the default, a saved choice and settings", () => {
    expect(resolveShowcase([mixed], some, [])).toEqual([]);
    expect(resolveShowcase([mixed], some, rows(["fq-ach-boss", true], ["fq-ach-caves"]))).toEqual([]);
    expect(earnedForShowcase([mixed], some)).toEqual([]);
    expect(checkShowcaseChoice([mixed], some, [{ id: "fq-ach-boss", featured: false }])).toMatchObject({ ok: false });
  });

  it("a saved silver ladder step comes back as its gold step once that's earned", () => {
    expect(ids(resolveShowcase([mixed], progress(SIX_COINS), rows(["fq-ach-coins-3", true])))).toEqual(["fq-ach-coins-6*"]);
  });
});

describe("resolveShowcase: the player's choice", () => {
  it("keeps their order and featured flags, featured first", () => {
    expect(ids(resolveShowcase(games, progress({ ...BOSS, ...THREE_COINS }), rows(["fq-ach-boss", true], ["fq-ach-coins-3"])))).toEqual(["fq-ach-boss*", "fq-ach-coins-3"]);
  });

  it("drops what's no longer earned, unknown or retired, and brings it back when earned again", () => {
    const chosen = rows(["fq-ach-cave", true], ["fq-ach-nowhere"], ["fq-ach-boss"]);
    expect(ids(resolveShowcase(games, progress(BOSS), chosen))).toEqual(["fq-ach-boss"]);
    const done = { ...BOSS, "fq-cave-1-exit": 1, "fq-cave-1-coins#1": 1, "fq-cave-1-gems": 3 };
    expect(ids(resolveShowcase(games, progress(done), chosen))).toEqual(["fq-ach-cave*", "fq-ach-boss"]);

    const retired = clone(game) as Game;
    retired.achievements = retired.achievements!.map((a) => (a.id === "fq-ach-boss" ? { ...a, retired: true } : a));
    expect(resolveShowcase([retired], progress(BOSS), rows(["fq-ach-boss"]))).toEqual([]);
  });

  it("shows a pinned ladder step as the highest step earned, once per ladder", () => {
    expect(ids(resolveShowcase(games, progress(SIX_COINS), rows(["fq-ach-coins-3", true])))).toEqual(["fq-ach-coins-6*"]);
    // Progress dropped below the pinned step: the step still earned shows.
    expect(ids(resolveShowcase(games, progress(THREE_COINS), rows(["fq-ach-coins-6"])))).toEqual(["fq-ach-coins-3"]);
    expect(ids(resolveShowcase(games, progress(SIX_COINS), rows(["fq-ach-coins-3"], ["fq-ach-coins-6"])))).toEqual(["fq-ach-coins-6"]);
  });

  it("doesn't fall back to the default when everything chosen is lost", () => {
    expect(resolveShowcase(games, progress(THREE_COINS), rows(["fq-ach-boss"]))).toEqual([]);
  });
});

describe("showcaseCards", () => {
  const items = resolveShowcase(games, progress({ ...BOSS, "fq-cave-1-gems": 1 }), []);

  it("hides spoilers from a viewer who hasn't earned them, never from the owner", () => {
    const visitor = showcaseCards(items, { isOwner: false, progressBySlug: new Map() });
    expect(visitor.map((c) => [c.id, c.hidden])).toEqual([
      ["fq-ach-caves", true],
      ["fq-ach-boss", false],
    ]);
    const owner = showcaseCards(items, { isOwner: true, progressBySlug: new Map() });
    expect(owner.every((c) => !c.hidden)).toBe(true);
    const caught = showcaseCards(items, { isOwner: false, progressBySlug: progress({ "fq-cave-1-exit": 1 }) });
    expect(caught[0]!.hidden).toBe(false);
  });

  it("sends plain data with the game's look", () => {
    const [card] = showcaseCards(items, { isOwner: true, progressBySlug: new Map() });
    expect(card).toMatchObject({ id: "fq-ach-caves", tier: "gold", gameSlug: game.slug, gameTitle: game.title, featured: true, why: null });
    expect(card!.look.mid).toMatch(/^#[0-9A-F]{6}$/);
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

describe("checkShowcaseChoice", () => {
  const earned = progress({ ...BOSS, ...SIX_COINS, "fq-cave-1-gems": 1 });
  const check = (choice: unknown) => checkShowcaseChoice(games, earned, choice);

  it("accepts earned achievements and returns them featured first", () => {
    expect(check([{ id: "fq-ach-boss", featured: false }, { id: "fq-ach-caves", featured: true }])).toEqual({
      ok: true,
      items: [{ id: "fq-ach-caves", featured: true }, { id: "fq-ach-boss", featured: false }],
    });
    expect(check([])).toEqual({ ok: true, items: [] });
  });

  it("refuses what isn't earned, a ladder step below the one earned, unknown IDs and repeats", () => {
    expect(check([{ id: "fq-ach-cave", featured: false }])).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-coins-3", featured: false }])).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-nowhere", featured: false }])).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-boss", featured: false }, { id: "fq-ach-boss", featured: true }])).toEqual({ ok: false, error: "An achievement is in your showcase twice." });
  });

  it("refuses more than 4 featured, more than 12 in all, and anything that isn't the right shape", () => {
    const many = (n: number, featured: boolean) => Array.from({ length: n }, (_, i) => ({ id: `fq-ach-x${i}`, featured }));
    expect(check(many(5, true))).toEqual({ ok: false, error: "Up to 4 featured achievements." });
    expect(check(many(13, false))).toEqual({ ok: false, error: "Up to 12 achievements." });
    expect(check([{ id: "Not An ID", featured: false }])).toMatchObject({ ok: false });
    expect(check("nope")).toMatchObject({ ok: false });
    expect(check([{ id: "fq-ach-boss", featured: false, extra: 1 }])).toMatchObject({ ok: false });
  });
});

describe("the card row (custom cards, lib/games/cards.ts)", () => {
  // The gold "Cleared Cave 1" has a card; nothing else does.
  const CARD = { src: "/games/fq/card-0123456789.webp", alt: "Cave card" };
  const cardOf = (_: Game, id: string) => (id === "fq-ach-cave" ? CARD : null);
  const done = progress({ ...BOSS, ...THREE_COINS, "fq-cave-1-exit": 1, "fq-cave-1-coins#1": 1, "fq-cave-1-gems": 3 });

  it("holds every earned achievement with a card, never in the showcase too", () => {
    expect(ids(cardRow(games, done, cardOf))).toEqual(["fq-ach-cave"]);
    expect(ids(resolveShowcase(games, done, [], cardOf))).not.toContain("fq-ach-cave");
    // Chosen before it got its card: it moves to the card row.
    expect(ids(resolveShowcase(games, done, rows(["fq-ach-cave", true], ["fq-ach-boss"]), cardOf))).toEqual(["fq-ach-boss"]);
    expect(cardRow(games, progress(BOSS), cardOf)).toEqual([]);
  });

  it("stops at 16", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ ...ACH.boss, id: `fq-ach-boss-${i}`, tier: "gold" as const }));
    const big = { ...game, achievements: many };
    expect(cardRow([big], progress(BOSS), () => CARD)).toHaveLength(16);
  });

  it("gives the card to its showcase card, and to no other", () => {
    const cards = showcaseCards([...resolveShowcase(games, done, [], cardOf), ...cardRow(games, done, cardOf)], { isOwner: true, progressBySlug: new Map() }, undefined, cardOf);
    expect(cards.filter((c) => c.card).map((c) => [c.id, c.card])).toEqual([["fq-ach-cave", CARD]]);
  });

  it("isn't choosable in settings: left out of the list, and dropped from a saved choice", () => {
    expect(earnedForShowcase(games, done, cardOf).map((e) => e.achievement.id)).not.toContain("fq-ach-cave");
    expect(checkShowcaseChoice(games, done, [{ id: "fq-ach-cave", featured: true }, { id: "fq-ach-boss", featured: false }], cardOf)).toEqual({
      ok: true,
      items: [{ id: "fq-ach-boss", featured: false }],
    });
  });
});
