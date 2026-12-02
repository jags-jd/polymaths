import { describe, expect, it } from "vitest";

import game from "@/data/games/final-fantasy-vii-remake-intergrade/index";
import { autoGoalValue, EMPTY_PROGRESS, gameProgress, gameStats, isGoalDone, sectionProgress, toProgressMap } from "@/lib/games/progress";
import { gameSchema, type Check, type Entry, type Game } from "@/lib/games/schema";

/**
 * The counts in docs/games/final-fantasy-vii-remake-intergrade.md ("Counts").
 * If the data changes, update the doc in the same PR — docs/adding-a-game.md.
 */

const SECTIONS = [
  // [section id, units (bosses included)]
  ["ff7r-ch1", 6],
  ["ff7r-ch2", 3],
  ["ff7r-ch3", 17],
  ["ff7r-ch4", 6],
  ["ff7r-ch5", 6],
  ["ff7r-ch6", 6],
  ["ff7r-ch7", 6],
  ["ff7r-ch8", 28],
  ["ff7r-ch9", 40],
  ["ff7r-ch10", 6],
  ["ff7r-ch11", 9],
  ["ff7r-ch12", 4],
  ["ff7r-ch13", 8],
  ["ff7r-ch14", 47],
  ["ff7r-ch15", 5],
  ["ff7r-ch16", 7],
  ["ff7r-ch17", 34],
  ["ff7r-ch18", 7],
  ["ff7r-intermission", 51],
  ["ff7r-whole-game", 38],
] as const;

const g = game as Game;
const sectionEntries = (s: Game["sections"][number]): Entry[] => [...s.entries, ...(s.extras ?? []).flatMap((x) => x.entries)];
const allEntries = (): Entry[] => g.sections.flatMap(sectionEntries);
const sectionOf = (trackableId: string) => g.sections.find((s) => sectionEntries(s).some((e) => e.trackables.some((t) => t.id === trackableId)))!;
const entryOf = (id: string) => allEntries().find((e) => e.id === id || e.trackables.some((t) => t.id === id))!;
const goal = (id: string) => (g.goals ?? []).flatMap((e) => e.trackables).find((t) => t.id === id) as Check;

describe("Final Fantasy VII Remake Intergrade data", () => {
  it("passes the schema", () => {
    expect(gameSchema.safeParse(game).success).toBe(true);
  });

  it.each(SECTIONS)("%s has %i units", (id, units) => {
    expect(sectionProgress(g.sections.find((s) => s.id === id)!, EMPTY_PROGRESS).total).toBe(units);
  });

  it("has the sections in order and the whole-game totals from the doc", () => {
    expect(g.sections.map((s) => s.id)).toEqual(SECTIONS.map(([id]) => id));
    const totals = Object.fromEntries(gameStats(g, EMPTY_PROGRESS).map((s) => [s.label, s.total]));
    expect(totals).toEqual({ Chapters: 18, Bosses: 32, "Side quests": 26, "Music discs": 31, Weapons: 30, Summons: 10, Manuscripts: 74 });
    // 334 section units + 6 automatic goals
    expect(gameProgress(g, EMPTY_PROGRESS).total).toBe(340);
  });

  it("uses only checks", () => {
    expect(allEntries().flatMap((e) => e.trackables).every((t) => t.kind === "check")).toBe(true);
  });

  it("keeps chapters out of item IDs, apart from chapter clears", () => {
    const withChapter = allEntries()
      .flatMap((e) => e.trackables.map((t) => t.id))
      .filter((id) => /^ff7r-(ch\d+|int\d)-/.test(id));
    expect(withChapter.every((id) => /^ff7r-(ch\d+|int\d)-(cleared|hard)$/.test(id))).toBe(true);
    expect(withChapter).toHaveLength(40);
  });

  it("places the researched corrections to the mockup", () => {
    expect(sectionOf("ff7r-disc-14").id).toBe("ff7r-ch13");
    expect(sectionOf("ff7r-disc-15").id).toBe("ff7r-ch13");
    expect(sectionOf("ff7r-summon-ifrit").id).toBe("ff7r-ch3");
    expect(sectionOf("ff7r-boss-weiss-the-immaculate-defeated").id).toBe("ff7r-ch17");
  });

  it("has four manuscripts of each volume and one Legacy book per character", () => {
    const books = allEntries()
      .flatMap((e) => e.trackables)
      .filter((t) => t.icon === "manuscript")
      .map((t) => t.id);
    for (const who of ["cloud", "barret", "tifa", "aerith"]) expect(books.filter((id) => id.startsWith(`ff7r-manuscript-${who}-`))).toHaveLength(15);
    expect(books.filter((id) => id.startsWith("ff7r-manuscript-intermission-"))).toHaveLength(14);
  });

  it("ticks Hardened Veteran from the 18 base chapters on Hard, not INTERmission", () => {
    const veteran = goal("ff7r-hardened-veteran");
    expect(autoGoalValue(g, veteran.auto!, EMPTY_PROGRESS).total).toBe(18);
    const hard = Array.from({ length: 18 }, (_, i) => ({ item_id: `ff7r-ch${i + 1}-hard`, value: 1 }));
    expect(isGoalDone(g, veteran, toProgressMap(hard))).toBe(true);
    expect(isGoalDone(g, veteran, toProgressMap(hard.slice(1)))).toBe(false);
    expect(autoGoalValue(g, goal("ff7r-road-to-revenge").auto!, EMPTY_PROGRESS).total).toBe(2);
  });

  it("counts every goal's set from the doc", () => {
    const total = (id: string) => autoGoalValue(g, goal(id).auto!, EMPTY_PROGRESS).total;
    expect(total("ff7r-best-in-the-business")).toBe(26);
    expect(total("ff7r-disc-jockey")).toBe(31);
    expect(total("ff7r-dressed-to-the-nines")).toBe(9);
    expect(total("ff7r-intelligence-agent")).toBe(20);
  });

  it("blurs the Chapter 17–18 bosses and Nero, not earlier bosses or chapters", () => {
    const spoilerBosses = allEntries()
      .filter((e) => e.kind === "boss" && e.spoiler)
      .map((e) => e.name);
    expect(spoilerBosses).toHaveLength(12);
    expect(spoilerBosses).toContain("Nero the Sable");
    expect(entryOf("ff7r-boss-specimen-h0512").spoiler).toBeUndefined();
    expect(entryOf("ff7r-boss-gigantipede").spoiler).toBeUndefined();
    expect(g.sections.every((s) => !s.spoiler)).toBe(true);
  });

  it("never names a blurred boss in anything that isn't blurred", () => {
    // Names that only appear late (Chapter 17–18 and INTERmission's finale).
    const secret = ["brain pod", "swordipede", "jenova", "rufus", "darkstar", "arsenal", "malboro", "pride and joy prototype", "weiss", "immaculate", "motor ball", "whisper", "sephiroth", "nero"];
    const leaks = allEntries()
      .filter((e) => !e.spoiler)
      .flatMap((e) => {
        const text = [e.name, e.note ?? "", ...e.trackables.map((t) => t.label)].join(" ").toLowerCase();
        return secret.filter((w) => text.includes(w)).map((w) => `${e.id}: ${w}`);
      });
    expect(leaks).toEqual([]);
  });
});
