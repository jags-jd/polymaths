import { expect, test } from "@playwright/test";

/**
 * Phase 0.4 step 6, "search everywhere": the game search (in the site header
 * since 2026-12-07) and the
 * Super Mario World skin's in-game search and spoiler reveal. Visitors only,
 * so these run without local Supabase.
 */

async function noHorizontalScroll(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

test("the header's game search finds games by title and opens one", async ({ page }) => {
  await page.goto("/games/stellar-blade");
  // On phones the box sits behind a search button.
  const open = page.getByRole("button", { name: "Search games" });
  const search = page.getByRole("searchbox", { name: "Find a game" });
  // A tap before the page has hydrated does nothing, so tap until the box opens.
  if (await open.isVisible()) {
    await expect(async () => {
      if (!(await search.isVisible())) await open.click();
      await expect(search).toBeVisible({ timeout: 1000 });
    }).toPass();
  }
  const found = page.getByRole("list", { name: "Games found" });

  await search.fill("yoshis");
  await expect(found.getByRole("link")).toHaveCount(1);
  await expect(found.getByRole("link", { name: "Yoshi's Crafted World" })).toBeVisible();

  await search.fill("fantasy remake");
  await expect(found.getByRole("link")).toHaveCount(1);
  await expect(found.getByRole("link", { name: "Final Fantasy VII Remake Intergrade" })).toBeVisible();

  await search.fill("tetris");
  await expect(found).toHaveCount(0);
  await expect(page.getByText("No game matches “tetris”.")).toBeVisible();
  await noHorizontalScroll(page);

  // Arrow down into the list, Enter follows the link.
  await search.fill("mario");
  await search.press("ArrowDown");
  await expect(found.getByRole("link", { name: "Super Mario World" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/games\/super-mario-world$/);

  // Enter in the box opens the first match.
  if (await open.isVisible()) await open.click();
  await search.fill("elden");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/games\/elden-ring$/);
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
