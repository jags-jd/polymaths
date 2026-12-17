import { expect, test } from "@playwright/test";

/**
 * Loading skeletons (components/loading). With JavaScript off the streamed
 * content never swaps in, so the page stays in its loading state: we see
 * exactly what a player sees while their progress loads.
 */
test.use({ javaScriptEnabled: false });

test("a game page shows public entries while progress loads", async ({ page }) => {
  await page.goto("/games/elden-ring");
  const loading = page.getByRole("status").filter({ hasText: "Loading the Elden Ring checklist" });
  await expect(loading).toHaveAttribute("aria-busy", "true");
  await expect(loading.getByText("Elden Ring", { exact: true })).toBeVisible();
  await expect(loading.getByText("Margit, the Fell Omen", { exact: true })).toBeVisible();
  await expect(loading.getByText(/Malenia/)).toHaveCount(0);
  await expect(loading.getByRole("button")).toHaveCount(0);
  await expect(loading.getByRole("progressbar")).toHaveCount(0);
  // The game's own background (Elden Ring's black), not the default white.
  const bg = await loading.evaluate((el) => getComputedStyle(el.parentElement!).backgroundColor);
  expect(bg).toBe("rgb(11, 10, 8)");
});

test("Super Mario World loads as its save file", async ({ page }) => {
  await page.goto("/games/super-mario-world");
  await expect(page.getByRole("status").filter({ hasText: "Loading the Super Mario World checklist" })).toBeVisible();
});

test("home and profiles load as skeletons, not blank space", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("status").filter({ hasText: "Loading your games" })).toBeVisible();
  await page.goto("/u/kiko_plays");
  await expect(page.getByRole("status").filter({ hasText: "Loading profile" })).toBeVisible();
});
