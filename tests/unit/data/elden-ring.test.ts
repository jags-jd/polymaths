import { describe, expect, it } from "vitest";

import game from "@/data/games/elden-ring/index";
import { autoGoalValue, EMPTY_PROGRESS, gameProgress, gameStats, isGoalDone, sectionProgress, toProgressMap } from "@/lib/games/progress";
import { gameSchema, type Check, type Entry, type Game, type Trackable } from "@/lib/games/schema";
import { entryRuns } from "@/lib/games/visibility";

/**
 * The counts in docs/games/elden-ring.md ("Counts"). If the data changes,
 * update the doc in the same PR — docs/adding-a-game.md.
 */

const SECTIONS = [
  // [section id, units]
  ["er-milestones", 4],
  ["er-bosses", 168],
  ["er-endings", 6],
  ["er-questlines", 34],
  ["er-collectibles", 5], // 5 meters
  ["er-legendary-armaments", 9],
  ["er-legendary-spells", 7],
  ["er-legendary-talismans", 8],
  ["er-spirit-ashes", 64],
  ["er-armor-sets", 126],
  ["er-dlc-bosses", 51],
  ["er-dlc-questlines", 14],
  ["er-dlc-collectibles", 3], // 3 meters
  ["er-dlc-spirit-ashes", 20],
  ["er-dlc-armor-sets", 30],
] as const;

const goal = (id: string) => ((game as Game).goals ?? []).flatMap((e) => e.trackables).find((t) => t.id === id) as Check;
const allEntries = (): Entry[] => game.sections.flatMap((s) => s.entries as Entry[]);
const allTrackables = (): Trackable[] => [...allEntries(), ...((game as Game).goals ?? [])].flatMap((e) => e.trackables);
const entryOf = (trackableId: string) => allEntries().find((e) => e.trackables.some((t) => t.id === trackableId))!;

describe("Elden Ring data", () => {
  it("passes the schema", () => {
    expect(gameSchema.safeParse(game).success).toBe(true);
  });

  it.each(SECTIONS)("%s has %i units", (id, units) => {
    const section = game.sections.find((s) => s.id === id)!;
    expect(sectionProgress(section as Game["sections"][number], EMPTY_PROGRESS).total).toBe(units);
  });

  it("has the sections in order and the whole-game totals from the doc", () => {
    expect(game.sections.map((s) => s.id)).toEqual(SECTIONS.map(([id]) => id));
    const totals = Object.fromEntries(gameStats(game as Game, EMPTY_PROGRESS).map((s) => [s.label, s.total]));
    expect(totals).toEqual({ Bosses: 219, "Legendary items": 30, "Spirit ashes": 84, "Armor sets": 156, Questlines: 48 });
    // 549 section units + 1 goal
    expect(gameProgress(game as Game, EMPTY_PROGRESS).total).toBe(550);
  });

  it("keeps every boss fight separate, repeat bosses included", () => {
    const cavalry = allEntries().filter((e) => e.kind === "boss" && e.name.startsWith("Night's Cavalry"));
    expect(cavalry).toHaveLength(9);
    expect(new Set(cavalry.map((e) => e.id)).size).toBe(9);
  });

  it("has the meters from the doc", () => {
    const meters = Object.fromEntries(allTrackables().flatMap((t) => (t.kind === "meter" ? [[t.id, t.max]] : [])));
    expect(meters).toEqual({
      "er-collect-map-fragments": 19,
      "er-collect-golden-seeds": 30,
      "er-collect-sacred-tears": 12,
      "er-collect-memory-stones": 8,
      "er-collect-talisman-pouches": 3,
      "er-collect-dlc-map-fragments": 5,
      "er-collect-scadutree-fragments": 50,
      "er-collect-revered-spirit-ash": 25,
    });
  });

  it("ticks the Legendary Ashen Remains goal from the six marked ashes", () => {
    const g = goal("er-legendary-ashen-remains");
    expect(autoGoalValue(game as Game, g.auto!, EMPTY_PROGRESS).total).toBe(6);
    const legendary = allEntries()
      .filter((e) => e.kind === "spirit-ash" && e.trackables[0]!.icon === "legendary")
      .map((e) => ({ item_id: e.trackables[0]!.id, value: 1 }));
    expect(legendary).toHaveLength(6);
    expect(isGoalDone(game as Game, g, toProgressMap(legendary))).toBe(true);
    expect(isGoalDone(game as Game, g, toProgressMap(legendary.slice(1)))).toBe(false);
  });

  it("blurs endings, late regions and the DLC's last area, not early bosses", () => {
    const spoiler = (id: string) => entryOf(id).spoiler === true;
    expect(allEntries().filter((e) => e.kind === "ending").every((e) => e.spoiler)).toBe(true);
    expect(spoiler("er-boss-margit-the-fell-omen")).toBe(false);
    expect(spoiler("er-boss-starscourge-radahn")).toBe(false);
    expect(spoiler("er-boss-malenia-blade-of-miquella")).toBe(true);
    expect(spoiler("er-boss-radagon-of-the-golden-order")).toBe(true);
    expect(spoiler("er-boss-promised-consort-radahn")).toBe(true);
    expect(spoiler("er-milestone-erdtree-aflame")).toBe(true);
  });

  it("never names a blurred boss or region in an entry that isn't blurred", () => {
    const bosses = allEntries().filter((e) => e.kind === "boss");
    const openNames = bosses.filter((e) => !e.spoiler).map((e) => e.name.toLowerCase()).join(" | ");
    const secret = new Set<string>();
    // Names the player knows early; only the late fight is the spoiler (docs/games/elden-ring.md, "Spoiler rule").
    const early = new Set(["beast clergyman"]);
    for (const b of bosses.filter((e) => e.spoiler)) {
      for (const part of b.name.split(" / ")) {
        const name = part.replace(/\s*\(.*?\)/g, "").trim();
        if (!openNames.includes(name.toLowerCase()) && !early.has(name.toLowerCase())) secret.add(name.toLowerCase());
      }
    }
    for (const s of game.sections) {
      for (const run of entryRuns(s.entries as Entry[], (e) => e.spoiler === true)) if (run.hidden) secret.add(run.group!.toLowerCase());
    }
    const leaks = allEntries()
      .filter((e) => !e.spoiler)
      .flatMap((e) => [...secret].filter((w) => `${e.name} ${e.note ?? ""}`.toLowerCase().includes(w)).map((w) => `${e.id}: ${w}`));
    expect(leaks).toEqual([]);
  });

  it("hides the secret regions under three merged 'Hidden' headings in Bosses", () => {
    const bosses = game.sections.find((s) => s.id === "er-bosses")!;
    const hidden = entryRuns(bosses.entries as Entry[], (e) => e.spoiler === true).filter((r) => r.hidden);
    expect(hidden.map((r) => r.entries.length)).toEqual([8, 4, 15]);
  });
});
