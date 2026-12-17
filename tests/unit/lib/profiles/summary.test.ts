import { describe, expect, it } from "vitest";

import type { GameSummary } from "@/lib/games/my-games";
import type { Game } from "@/lib/games/schema";
import { initials } from "@/lib/profiles/initials";
import { completeNote, profileGameOrder, profileTotals } from "@/lib/profiles/summary";

const summary = (slug: string, done: number, total: number, lastPlayed: string): GameSummary => ({
  game: { slug } as Game,
  progress: { done, total, percent: Math.floor((done * 100) / total) },
  lastPlayed,
});

const smw = summary("smw", 358, 358, "2026-11-01T00:00:00Z");
const er = summary("er", 341, 550, "2026-11-20T00:00:00Z");
const sb = summary("sb", 187, 340, "2026-11-25T00:00:00Z");
const yoshi = summary("yoshi", 393, 958, "2026-11-30T00:00:00Z");

describe("profileTotals", () => {
  it("counts games started, games at 100% and units done", () => {
    expect(profileTotals([smw, er, sb, yoshi])).toEqual({ gamesStarted: 4, gamesComplete: 1, thingsDone: 1279 });
  });

  it("is all zeros for a player who hasn't started anything", () => {
    expect(profileTotals([])).toEqual({ gamesStarted: 0, gamesComplete: 0, thingsDone: 0 });
  });
});

describe("profileGameOrder", () => {
  it("puts the furthest-along games first, as the mockup does", () => {
    expect(profileGameOrder([yoshi, sb, smw, er]).map((s) => s.game.slug)).toEqual(["smw", "er", "sb", "yoshi"]);
  });

  it("breaks ties by most recently played, without changing its input", () => {
    const older = summary("older", 1, 2, "2026-11-01T00:00:00Z");
    const newer = summary("newer", 5, 10, "2026-11-02T00:00:00Z");
    const input = [older, newer];
    expect(profileGameOrder(input).map((s) => s.game.slug)).toEqual(["newer", "older"]);
    expect(input).toEqual([older, newer]);
  });
});

describe("initials", () => {
  it("takes the first letter of up to two words", () => {
    expect(initials("Kiko")).toBe("K");
    expect(initials("sam ito")).toBe("SI");
    expect(initials("Professor Quillsworth the Completionist")).toBe("PQ");
  });

  it("keeps characters outside the basic plane whole, and never returns nothing", () => {
    expect(initials("𝒜da")).toBe("𝒜");
    expect(initials("   ")).toBe("?");
  });
});

describe("completeNote", () => {
  it("names the game at 100%, or the first and how many more; none, no note", () => {
    expect(completeNote([])).toBeNull();
    expect(completeNote(["Super Mario World"])).toBe("that one is Super Mario World!");
    expect(completeNote(["Elden Ring", "Yoshi's Crafted World", "Pikmin 4"])).toBe("Elden Ring and 2 more!");
  });
});
