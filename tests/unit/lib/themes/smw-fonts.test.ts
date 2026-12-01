import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { getGame } from "@/lib/games/load";
import { gameTokens } from "@/lib/themes/tokens";

/**
 * Super Mario World's fonts are fixed (Jan, 2026-12-02): Press Start 2P for
 * titles and numbers, Pixelify Sans for everything else. Adding a game, a theme
 * or a font must never change them. If this test fails, the change is wrong,
 * not the test: ask Jan before editing it.
 */
describe("Super Mario World fonts", () => {
  const game = getGame("super-mario-world");

  it("keeps the smw-save-file skin", () => {
    expect(game?.skin).toBe("smw-save-file");
  });

  it("uses Press Start 2P for titles and numbers, Pixelify Sans for the rest", () => {
    const tokens = gameTokens(game!);
    expect(tokens["font-pixel"]).toMatch(/^var\(--font-press-start\b/);
    expect(tokens["font-body"]).toMatch(/^var\(--font-pixelify\b/);
  });

  it("loads both fonts in the root layout under those variable names", () => {
    const layout = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");
    expect(layout).toMatch(/Press_Start_2P\(\{\s*variable:\s*"--font-press-start"/);
    expect(layout).toMatch(/Pixelify_Sans\(\{\s*variable:\s*"--font-pixelify"[^)]*weight:\s*\["500",\s*"600",\s*"700"\]/);
    expect(layout).toContain("${pressStart.variable}");
    expect(layout).toContain("${pixelify.variable}");
  });
});
