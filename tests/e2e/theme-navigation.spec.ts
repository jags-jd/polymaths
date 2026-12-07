import { expect, test, type Page } from "@playwright/test";

/**
 * Client navigation keeps the previous page mounted but hidden (Cache
 * Components), so a page's theme <style> must switch off when you leave it.
 */
const rootTokens = (page: Page) =>
  page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    return { surface: css.getPropertyValue("--surface"), header: css.getPropertyValue("--header-bg") };
  });

test("a game's theme does not follow you to the next page", async ({ page }) => {
  await page.goto("/games/elden-ring");
  const elden = await rootTokens(page);
  await page.goto("/");
  const home = await rootTokens(page);
  expect(elden.surface).not.toBe(home.surface);

  // Home → Elden Ring → back home: the home page's own look again.
  await page.getByRole("link", { name: /Elden Ring/ }).first().click();
  await page.waitForURL(/\/games\/elden-ring/);
  await expect.poll(() => rootTokens(page)).toEqual(elden);
  await page.goBack();
  await page.waitForURL((url) => url.pathname === "/");
  await expect.poll(() => rootTokens(page)).toEqual(home);

  // …and forward again: Elden Ring's look comes back.
  await page.goForward();
  await page.waitForURL(/\/games\/elden-ring/);
  await expect.poll(() => rootTokens(page)).toEqual(elden);
});

test("the site header is the same white bar with the logo on every game (Jan, 2026-12-07)", async ({ page }) => {
  for (const slug of ["super-mario-world", "yoshis-crafted-world", "stellar-blade", "elden-ring", "final-fantasy-vii-remake-intergrade"]) {
    await page.goto(`/games/${slug}`);
    const header = page.locator("header.site-header");
    await expect(header).toHaveCSS("background-color", "rgb(255, 255, 255)");
    // No game-coloured stripe underneath: one neutral hairline.
    await expect(header).toHaveCSS("border-bottom", "1px solid rgb(231, 229, 226)");
    await expect(header.getByRole("img", { name: "Polymaths" })).toBeVisible();
  }
});
