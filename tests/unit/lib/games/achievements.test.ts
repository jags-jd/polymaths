import { describe, expect, it } from "vitest";

import { achievementValue, defaultShowcase, earnedAchievements, isAchievementEarned, isAchievementHidden, isAchievementSpoiler } from "@/lib/games/achievements";
import { toProgressMap } from "@/lib/games/progress";
import { gameSchema, type Achievement, type Game } from "@/lib/games/schema";
import { achievementProblems } from "@/lib/games/validate";
import { clone, fixtureGame, otherGame } from "@/tests/unit/fixtures/games";

/** Profile achievements — docs/decisions/2026-12-03-profile-achievements.md. */

const map = (entries: Record<string, number>) => toProgressMap(Object.entries(entries).map(([item_id, value]) => ({ item_id, value })));

const ACH = {
  boss: { id: "fq-ach-boss", name: "Beat the Meadow Boss", tier: "gold", badge: "skull", when: { done: "fq-meadow-boss" } },
  cave: { id: "fq-ach-cave", name: "Cleared Cave 1", tier: "gold", badge: "skull", when: { done: "fq-cave-1" } },
  coins3: { id: "fq-ach-coins-3", name: "3 coins", tier: "gold", badge: "coin", when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 3, ladder: "coins" } },
  coins6: { id: "fq-ach-coins-6", name: "Every coin", tier: "gold", badge: "coin", when: { count: { match: { trackableKind: "pips" }, count: "units" }, atLeast: 6, ladder: "coins" } },
  caves: { id: "fq-ach-caves", name: "Reached the Caves", tier: "gold", badge: "flag", when: { reached: { section: "fq-caves" } } },
  goal: { id: "fq-ach-goal", name: "Every exit", tier: "gold", badge: "exit", when: { done: "fq-goal-all-exits" } },
  all: { id: "fq-ach-all", name: "Fixture Quest 100%", tier: "platinum", badge: "crown", when: { complete: true } },
  every: { id: "fq-ach-every", name: "Every achievement", tier: "platinum", badge: "trophy", when: { all: true } },
  trophy: { id: "fq-ach-trophy", name: "Platinum trophy", tier: "platinum", badge: "trophy", when: { done: "fq-trophy" } },
} satisfies Record<string, Achievement>;

function withAchievements(...achievements: Achievement[]): Game {
  const game = clone(fixtureGame) as Game;
  game.achievements = achievements;
  return game;
}

/** The fixture with a platinum trophy entry (one check, icon "trophy") in its first section. */
function withTrophy(...achievements: Achievement[]): Game {
  const game = withAchievements(...achievements);
  game.sections[0].entries.push({ id: "fq-trophy", name: "Platinum trophy", kind: "trophy", trackables: [{ id: "fq-trophy-earned", kind: "check", label: "Earned", icon: "trophy" }] });
  return game;
}

const game = withAchievements(ACH.boss, ACH.cave, ACH.coins3, ACH.coins6, ACH.caves, ACH.goal, ACH.all);
const issues = (g: unknown) => {
  const result = gameSchema.safeParse(g);
  return result.success ? [] : result.error.issues.map((i) => i.message);
};

describe("achievements: schema", () => {
  it("accepts all four kinds", () => {
    expect(issues(game)).toEqual([]);
  });

  it("keeps platinum for 100%, every achievement, or a platinum trophy", () => {
    const always = "100% (`complete`) and every achievement (`all`) are always platinum";
    expect(issues(withAchievements({ ...ACH.all, tier: "gold" }))).toContain(always);
    expect(issues(withAchievements({ ...ACH.every, tier: "gold" }))).toContain(always);
    expect(issues(withAchievements({ ...ACH.coins3, tier: "platinum" }))).toContain(
      "Platinum is only for 100%, every achievement (`all`), or the game's platinum trophy (`done`)",
    );
    // A platinum `done` passes the schema; data:validate checks it's a trophy.
    expect(issues(withAchievements({ ...ACH.boss, tier: "platinum" }))).toEqual([]);
  });

  it("needs the game's prefix and an ID no item uses", () => {
    expect(issues(withAchievements({ ...ACH.boss, id: "xx-ach" }))).toContain('ID "xx-ach" must start with "fq-"');
    expect(issues(withAchievements({ ...ACH.boss, id: "fq-meadow-1" }))).toContain('Duplicate ID "fq-meadow-1"');
  });
});

describe("achievements: data:validate", () => {
  it("finds nothing wrong with good achievements", () => {
    expect(achievementProblems(game)).toEqual([]);
  });

  it("reports targets that don't exist or can't be reached", () => {
    const bad = withAchievements(
      { ...ACH.boss, when: { done: "fq-nowhere" } },
      { ...ACH.boss, id: "fq-ach-old", when: { done: "fq-meadow-old" } },
      { ...ACH.caves, when: { reached: { section: "fq-caves", group: "Deep" } } },
      { ...ACH.coins6, when: { ...ACH.coins6.when, atLeast: 7 } },
      { ...ACH.coins3, id: "fq-ach-hats", when: { count: { match: { icon: "nothing" } }, atLeast: 1 } },
    );
    expect(achievementProblems(bad)).toEqual([
      'achievement "fq-ach-boss" points at "fq-nowhere", which isn\'t an entry or trackable',
      'achievement "fq-ach-old" points at retired "fq-meadow-old"',
      'achievement "fq-ach-caves" reaches group "Deep", which has no entries in "fq-caves"',
      'achievement "fq-ach-coins-6" needs 7, but only 6 can be counted',
      'achievement "fq-ach-hats" counts something that matches nothing',
    ]);
  });

  it("keeps a ladder's steps counting the same thing, each step once", () => {
    const bad = withAchievements(ACH.coins3, { ...ACH.coins6, when: { ...ACH.coins6.when, atLeast: 2, count: { match: { trackableKind: "pips" } } } }, { ...ACH.coins3, id: "fq-ach-coins-3b" });
    expect(achievementProblems(bad)).toEqual([
      'achievement "fq-ach-coins-6" is in ladder "coins" but counts something different from its other steps',
      'achievement "fq-ach-coins-3b" repeats step 3 of ladder "coins"',
    ]);
  });

  it("a platinum `done` must be the game's platinum trophy", () => {
    expect(achievementProblems(withAchievements({ ...ACH.boss, tier: "platinum" }))).toEqual([
      'achievement "fq-ach-boss" is platinum, but "fq-meadow-boss" isn\'t a trophy check (icon "trophy")',
    ]);
    expect(achievementProblems(withTrophy(ACH.trophy, ACH.boss))).toEqual([]);
  });

  it("allows one `all`, only without a platinum trophy, and only with something to collect", () => {
    expect(achievementProblems(withAchievements(ACH.every, ACH.boss))).toEqual([]);
    expect(achievementProblems(withAchievements(ACH.every, ACH.all))).toEqual([
      'achievement "fq-ach-every" needs every other achievement, but there are none',
    ]);
    expect(achievementProblems(withAchievements(ACH.every, { ...ACH.every, id: "fq-ach-every-2" }, ACH.boss))).toEqual([
      'more than one "every achievement" achievement: fq-ach-every, fq-ach-every-2',
    ]);
    expect(achievementProblems(withTrophy(ACH.trophy, ACH.every, ACH.boss))).toEqual([
      'achievement "fq-ach-every" (every achievement) is only for games without a platinum trophy achievement',
    ]);
  });
});

describe("achievements: earned", () => {
  it("a thing done: an entry, every trackable in it", () => {
    expect(isAchievementEarned(game, ACH.boss, map({}))).toBe(false);
    expect(isAchievementEarned(game, ACH.boss, map({ "fq-meadow-boss-exit": 1 }))).toBe(true);
    expect(isAchievementEarned(game, ACH.cave, map({ "fq-cave-1-exit": 1, "fq-cave-1-coins#1": 1 }))).toBe(false);
    expect(isAchievementEarned(game, ACH.cave, map({ "fq-cave-1-exit": 1, "fq-cave-1-coins#1": 1, "fq-cave-1-gems": 3 }))).toBe(true);
  });

  it("a goal entry counts like the goal", () => {
    expect(isAchievementEarned(game, ACH.goal, map({ "fq-goal-all-exits-done": 1 }))).toBe(true);
  });

  it("a count reached, with how far it has got", () => {
    const progress = map({ "fq-meadow-1-coins#1": 1, "fq-meadow-1-coins#2": 1 });
    expect(achievementValue(game, ACH.coins3, progress)).toEqual({ done: 2, target: 3 });
    expect(isAchievementEarned(game, ACH.coins3, map({ "fq-meadow-1-coins#1": 1, "fq-meadow-1-coins#2": 1, "fq-cave-1-coins#1": 1 }))).toBe(true);
  });

  it("an area reached: any tick in it", () => {
    expect(isAchievementEarned(game, ACH.caves, map({ "fq-meadow-1-exit": 1 }))).toBe(false);
    expect(isAchievementEarned(game, ACH.caves, map({ "fq-cave-1-gems": 1 }))).toBe(true);
  });

  it("100% needs everything", () => {
    expect(isAchievementEarned(game, ACH.all, map({ "fq-meadow-1-exit": 1 }))).toBe(false);
  });

  it("every achievement: all the others that aren't platinum, retired ones left out", () => {
    const g = withAchievements(ACH.every, ACH.all, ACH.boss, ACH.caves, { ...ACH.cave, retired: true });
    expect(achievementValue(g, ACH.every, map({ "fq-meadow-boss-exit": 1 }))).toEqual({ done: 1, target: 2 });
    expect(isAchievementEarned(g, ACH.every, map({ "fq-meadow-boss-exit": 1, "fq-cave-1-gems": 1 }))).toBe(true);
    expect(isAchievementSpoiler(g, ACH.every)).toBe(false);
  });

  it("bronze and silver are hidden, and every achievement doesn't need them", () => {
    const g = withAchievements(ACH.every, ACH.boss, { ...ACH.caves, tier: "silver" }, { ...ACH.coins3, tier: "bronze" });
    const boss = map({ "fq-meadow-boss-exit": 1 });
    expect(achievementValue(g, ACH.every, boss)).toEqual({ done: 1, target: 1 });
    expect(earnedAchievements(g, map({ "fq-meadow-boss-exit": 1, "fq-cave-1-gems": 1 })).map((a) => a.id)).toEqual(["fq-ach-every", "fq-ach-boss"]);
  });

  it("a retired achievement is never earned", () => {
    expect(isAchievementEarned(game, { ...ACH.boss, retired: true }, map({ "fq-meadow-boss-exit": 1 }))).toBe(false);
  });

  it("shows only the highest earned step of a ladder, and loses it if progress drops", () => {
    const six = map({ "fq-meadow-1-coins#1": 1, "fq-meadow-1-coins#2": 1, "fq-meadow-1-coins#3": 1, "fq-meadow-1-coins#4": 1, "fq-meadow-1-coins#5": 1, "fq-cave-1-coins#1": 1 });
    expect(earnedAchievements(game, six).map((a) => a.id)).toEqual(["fq-ach-coins-6", "fq-ach-caves"]);
    const three = map({ "fq-meadow-1-coins#1": 1, "fq-meadow-1-coins#2": 1, "fq-meadow-1-coins#3": 1 });
    expect(earnedAchievements(game, three).map((a) => a.id)).toEqual(["fq-ach-coins-3"]);
  });
});

describe("achievements: spoilers", () => {
  it("is a spoiler when what it points at is", () => {
    expect(isAchievementSpoiler(game, ACH.cave)).toBe(true);
    expect(isAchievementSpoiler(game, ACH.caves)).toBe(true);
    expect(isAchievementSpoiler(game, ACH.boss)).toBe(false);
    expect(isAchievementSpoiler(game, ACH.coins3)).toBe(false);
    expect(isAchievementSpoiler(game, ACH.all)).toBe(false);
    expect(isAchievementSpoiler(game, { ...ACH.coins3, when: { ...ACH.coins3.when, count: { ...ACH.coins3.when.count, section: "fq-caves" } } })).toBe(true);
  });

  it("stays hidden until the viewer earns it or reveals it", () => {
    expect(isAchievementHidden(game, ACH.cave, map({}), false)).toBe(true);
    expect(isAchievementHidden(game, ACH.cave, map({}), true)).toBe(false);
    expect(isAchievementHidden(game, ACH.cave, map({ "fq-cave-1-exit": 1, "fq-cave-1-coins#1": 1, "fq-cave-1-gems": 3 }), false)).toBe(false);
    expect(isAchievementHidden(game, ACH.caves, map({ "fq-cave-1-gems": 1 }), false)).toBe(false);
    expect(isAchievementHidden(game, ACH.boss, map({}), false)).toBe(false);
  });
});

describe("defaultShowcase", () => {
  it("orders by tier, then each game's own order, and stops at the limit", () => {
    const other = { ...(otherGame as Game) };
    const earned = [
      { game, achievement: { ...ACH.boss, tier: "bronze" } as Achievement },
      { game, achievement: { ...ACH.coins6, tier: "silver" } as Achievement },
      { game: other, achievement: ACH.goal as Achievement },
      { game, achievement: { ...ACH.caves, tier: "silver" } as Achievement },
      { game, achievement: ACH.all as Achievement },
    ];
    expect(defaultShowcase(earned).map((e) => e.achievement.id)).toEqual(["fq-ach-all", "fq-ach-goal", "fq-ach-coins-6", "fq-ach-caves", "fq-ach-boss"]);
    expect(defaultShowcase(earned, 2)).toHaveLength(2);
  });
});
