import { describe, expect, it } from "vitest";

import { filterGames, sortGames, stepGame, type PickerGame } from "@/lib/games/game-picker";

const game = (title: string, over: Partial<PickerGame> = {}): PickerGame => ({
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  title,
  missing: false,
  unsaved: false,
  ...over,
});

const games = sortGames([game("Pikmin 10"), game("Elden Ring", { missing: true }), game("Pikmin 4", { missing: true }), game("Pokémon", { unsaved: true }), game("Bananza")]);
const titles = (list: PickerGame[]) => list.map((g) => g.title);

describe("game picker", () => {
  it("sorts by title, numbers by value", () => {
    expect(titles(games)).toEqual(["Bananza", "Elden Ring", "Pikmin 4", "Pikmin 10", "Pokémon"]);
  });

  it("combines the filter with the search", () => {
    expect(titles(filterGames(games, "missing"))).toEqual(["Elden Ring", "Pikmin 4"]);
    expect(titles(filterGames(games, "missing", "pik"))).toEqual(["Pikmin 4"]);
    expect(titles(filterGames(games, "all", "pokemon"))).toEqual(["Pokémon"]);
    expect(filterGames(games, "unsaved", "elden")).toEqual([]);
  });

  it("steps through the games the filter leaves and stops at the ends", () => {
    expect(stepGame(games, "all", "bananza", 1)?.title).toBe("Elden Ring");
    expect(stepGame(games, "all", "bananza", -1)).toBeNull();
    expect(stepGame(games, "missing", "elden-ring", 1)?.title).toBe("Pikmin 4");
    expect(stepGame(games, "missing", "pikmin-4", 1)).toBeNull();
  });

  it("steps from a game that just left the filter", () => {
    expect(stepGame(games, "missing", "pikmin-10", -1)?.title).toBe("Pikmin 4");
  });
});
