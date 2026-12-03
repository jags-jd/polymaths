import { expect, test } from "@playwright/test";

/**
 * Phase 0.4 step 6, "search everywhere": the home page's game search and the
 * Super Mario World skin's in-game search and spoiler reveal. Visitors only,
 * so these run without local Supabase.
 */

async function noHorizontalScroll(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

test("home search filters the games by title", async ({ page }) => {
  await page.goto("/");
  const games = page.getByRole("region", { name: "Games" });
  const search = page.getByRole("searchbox", { name: "Find a game" });
  await expect(games.getByRole("link")).toHaveCount(5);

  await search.fill("yoshis");
  await expect(games.getByRole("link")).toHaveCount(1);
  await expect(games.getByRole("link", { name: /Yoshi's Crafted World/ })).toBeVisible();

  await search.fill("fantasy remake");
  await expect(games.getByRole("link", { name: /Final Fantasy VII Remake Intergrade/ })).toBeVisible();
  await expect(games.getByRole("link")).toHaveCount(1);

  await search.fill("zelda");
  await expect(page.getByRole("region", { name: "Games" })).toHaveCount(0);
  await expect(page.getByText("No game matches “zelda”.")).toBeVisible();

  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(games.getByRole("link")).toHaveCount(5);
  await noHorizontalScroll(page);
});

test("Super Mario World: search jumps to a level, and the Special Zone stays hidden until revealed", async ({ page }) => {
  await page.goto("/games/super-mario-world");
  const search = page.getByRole("searchbox", { name: "Search this checklist" });
  const results = page.getByRole("list", { name: "Search results" });

  await search.fill("donut plains 3");
  await results.getByRole("button", { name: /Donut Plains 3/ }).click();
  await expect(search).toHaveValue("");
  await expect(page.locator("#smw-donut-plains-3")).toBeInViewport();

  // Special Zone course names are spoilers: blurred, and search can't find them.
  await expect(page.getByRole("button", { name: "Hidden spoiler. Reveal level name" })).toHaveCount(8);
  await search.fill("tubular");
  await expect(page.getByText("Nothing matches “tubular”.")).toBeVisible();

  // Tapping one reveals just that course.
  await search.fill("");
  await page.getByRole("button", { name: "Hidden spoiler. Reveal level name" }).first().click();
  await expect(page.getByRole("button", { name: "Hidden spoiler. Reveal level name" })).toHaveCount(7);

  // The switch reveals them all, and search finds them.
  await page.getByRole("switch", { name: "Reveal all spoilers" }).click();
  await expect(page.getByRole("button", { name: "Hidden spoiler. Reveal level name" })).toHaveCount(0);
  await search.fill("tubular");
  await results.getByRole("button", { name: /Tubular/ }).click();
  await expect(page.locator("#smw-tubular")).toBeInViewport();
  await noHorizontalScroll(page);
});
