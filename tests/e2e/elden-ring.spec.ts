import { expect, test, type Page } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Elden Ring (phase 0.4 step 4): boss rows grouped by region, gallery tiles,
 * meters, the hidden-area heading for regions that are all spoilers, and search.
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const PAGE = "/games/elden-ring";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

async function rows(userId: string) {
  const { data } = await admin.from("progress").select("item_id, value").eq("user_id", userId).order("item_id");
  return data;
}

test("boss rows, ash tiles and meters save and survive a reload", async ({ page, context }) => {
  const user = await createOnboardedUser("Tarnished Tester");
  await signInAs(context, user);
  await page.goto(PAGE);
  await expect(page.getByText("0 of 550 done. 550 to go.")).toBeVisible();

  // Bosses sit under their region's sub-heading.
  await expect(page.locator("#er-bosses").getByRole("heading", { level: 3, name: /Limgrave/ })).toBeVisible();

  await button(page, "Margit, the Fell Omen: Defeated").click();
  await button(page, "Lone Wolf Ashes: Obtained").click();
  await button(page, "Sacred Tears: Found 3 of 12").click();
  await expect(button(page, "Margit, the Fell Omen: Defeated")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("2 of 550 done. 548 to go.")).toBeVisible();
  // Wait for the saves to land before reloading (a reload cancels saves in flight).
  await expect.poll(() => rows(user.id)).toEqual([
    { item_id: "er-ash-lone-wolf", value: 1 },
    { item_id: "er-boss-margit-the-fell-omen", value: 1 },
    { item_id: "er-collect-sacred-tears", value: 3 },
  ]);

  await page.reload();
  await expect(button(page, "Margit, the Fell Omen: Defeated")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "Lone Wolf Ashes: Obtained")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "Sacred Tears: Found 3 of 12")).toHaveAttribute("aria-pressed", "true");
  await noHorizontalScroll(page);
});

test("a region whose bosses are all spoilers hides its name too", async ({ page }) => {
  await page.goto(PAGE);
  const bosses = page.locator("#er-bosses");
  await expect(bosses.getByText("Malenia")).toHaveCount(0);
  await expect(bosses.getByText("Miquella's Haligtree", { exact: false })).toHaveCount(0);
  await expect(bosses.getByRole("heading", { level: 3, name: "Hidden", exact: true })).toHaveCount(3);
  // Endings are all blurred.
  await expect(page.locator("#er-endings").getByRole("button", { name: "Hidden spoiler. Reveal it" })).toHaveCount(6);

  // Revealing everything shows the region again.
  await page.getByRole("switch", { name: "Reveal all spoilers" }).click();
  await expect(bosses.getByRole("heading", { level: 3, name: /Miquella's Haligtree/ })).toBeVisible();
  await noHorizontalScroll(page);
});

test("search finds a boss and jumps to it, but not a hidden one", async ({ page }) => {
  await page.goto(PAGE);
  const search = page.getByRole("searchbox", { name: "Search this checklist" });
  const results = page.getByRole("list", { name: "Search results" });
  await search.fill("rennala");
  await results.getByRole("button", { name: /Rennala/ }).click();
  await expect(page.locator("#er-rennala-queen-of-the-full-moon")).toBeInViewport();

  await search.fill("malenia");
  await expect(page.getByText("Nothing matches “malenia”.")).toBeVisible();
});
