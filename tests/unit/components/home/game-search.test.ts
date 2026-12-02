import { describe, expect, it } from "vitest";

import { normalizeTitle, titleMatches } from "@/components/home/GameSearch";

describe("home game search", () => {
  it("matches every word of the query, in any order, ignoring case, accents and punctuation", () => {
    expect(titleMatches("Yoshi's Crafted World", "yoshis")).toBe(true);
    expect(titleMatches("Yoshi's Crafted World", "world crafted")).toBe(true);
    expect(titleMatches("Final Fantasy VII Remake Intergrade", "fantasy remake")).toBe(true);
    expect(titleMatches("Pokémon Red", "POKEMON")).toBe(true);
    expect(titleMatches("Elden Ring", "mario")).toBe(false);
    expect(titleMatches("Super Mario World", "mario ring")).toBe(false);
  });

  it("matches everything when the query is empty or only punctuation", () => {
    expect(titleMatches("Stellar Blade", "")).toBe(true);
    expect(titleMatches("Stellar Blade", "  '!  ")).toBe(true);
  });

  it("normalizes titles to plain lowercase words", () => {
    expect(normalizeTitle("  Yoshi's   Crafted-World ")).toBe("yoshis crafted world");
  });
});
