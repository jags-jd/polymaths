import { expect, test, type Page } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Showcase settings — docs/decisions/2026-12-03-profile-achievements.md and
 * docs/decisions/2026-12-17-gold-card-shelf.md: "Featured" takes platinums
 * (up to 4), "Shelf" takes golds with a card (up to 32), filled from earned
 * achievements by drag and drop or buttons, saved as one list; "Use my best
 * automatically" goes back to the default.
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

// Two platinums and two golds with a card, each one tick; in the default order (game order).
const ITEMS: [gameSlug: string, itemId: string, value: number][] = [
  ["elden-ring", "er-milestone-platinum-trophy", 1],
  ["final-fantasy-vii-remake-intergrade", "ff7r-mastery-platinum", 1],
  ["stellar-blade", "sb-extra-boss-scarlet", 1],
  ["stellar-blade", "sb-ngplus-complete", 1],
  // A gold without a card, and a bronze: never offered.
  ["elden-ring", "er-collect-golden-seeds", 30],
  ["elden-ring", "er-boss-godrick-the-grafted", 1],
];
const ER_PLATINUM = "Platinum trophy";
const FF7R_PLATINUM = "Platinum Trophy";
const SCARLET = "Scarlet defeated";
const NG_PLUS = "New Game+ finished";

async function playerWithTrophies(page: Page, name: string) {
  const user = await createOnboardedUser(name);
  const { error } = await admin.from("progress").insert(ITEMS.map(([game_slug, item_id, value]) => ({ user_id: user.id, game_slug, item_id, value })));
  if (error) throw error;
  await signInAs(page.context(), user);
  await page.goto("/settings/profile");
  return user;
}

const zone = (page: Page, name: string | RegExp) => page.getByRole("list", { name });
const featured = (page: Page) => zone(page, /^Featured/);
const shelf = (page: Page) => zone(page, "Shelf");
const pool = (page: Page) => zone(page, "Your achievements");
const names = (list: ReturnType<typeof zone>) => list.getByRole("listitem").locator("[data-slot=item-name]");

async function savedRows(userId: string) {
  const { data, error } = await admin.from("showcase").select("achievement_id, position, featured").eq("user_id", userId).order("position");
  if (error) throw error;
  return data;
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test("starts from the automatic best; a saved choice shows on the profile", async ({ page }) => {
  const user = await playerWithTrophies(page, "Showcase Chooser");
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("Your profile shows your best achievements automatically.", { exact: false })).toBeVisible();
  await expect(names(featured(page))).toHaveText([ER_PLATINUM]);
  await expect(names(shelf(page))).toHaveText([SCARLET, NG_PLUS]);
  await expect(names(pool(page))).toHaveText([FF7R_PLATINUM]);
  await expect(showcase.getByText(/Golden Seeds|Godrick/)).toHaveCount(0);
  await expect(showcase.getByRole("button", { name: "Save showcase" })).toBeDisabled();

  // Golds can't be featured.
  await expect(button(page, `Feature ${SCARLET}`)).toHaveCount(0);

  await button(page, `Feature ${FF7R_PLATINUM}`).click();
  await button(page, `Remove ${SCARLET}`).click();
  await expect(names(featured(page))).toHaveText([ER_PLATINUM, FF7R_PLATINUM]);
  await expect(names(pool(page))).toHaveText([SCARLET]);

  await showcase.getByRole("button", { name: "Save showcase" }).click();
  await expect(showcase.getByText("Showcase saved.")).toBeVisible();
  expect(await savedRows(user.id)).toEqual([
    { achievement_id: "er-ach-platinum-trophy", position: 1, featured: true },
    { achievement_id: "ff7r-ach-platinum-trophy", position: 2, featured: true },
    { achievement_id: "sb-ach-new-game-plus", position: 3, featured: false },
  ]);

  await page.goto(`/u/${user.ign}`);
  await expect(page.getByRole("region", { name: "Featured achievements" }).getByText("1 / 2")).toBeVisible();
  await expect(page.getByRole("list", { name: "Shelf" }).getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("list", { name: "Shelf" }).getByRole("article", { name: `Gold: ${NG_PLUS}, Stellar Blade` })).toBeVisible();
});

test("a gold put back goes on the shelf, and the player can go back to the automatic best", async ({ page }) => {
  const user = await playerWithTrophies(page, "Showcase Limits");
  await button(page, `Remove ${SCARLET}`).click();
  await button(page, `Add ${SCARLET} to the shelf`).click();
  await expect(names(shelf(page))).toHaveText([NG_PLUS, SCARLET]);

  const showcase = page.getByRole("region", { name: "Showcase" });
  await showcase.getByRole("button", { name: "Save showcase" }).click();
  await expect(showcase.getByText("Showcase saved.")).toBeVisible();
  expect((await savedRows(user.id)).map((r) => r.achievement_id)).toEqual(["er-ach-platinum-trophy", "sb-ach-new-game-plus", "sb-ach-scarlet"]);

  await showcase.getByRole("button", { name: "Use my best automatically" }).click();
  await expect(showcase.getByText("Your profile shows your best achievements again.")).toBeVisible();
  expect(await savedRows(user.id)).toEqual([]);
  await expect(names(shelf(page))).toHaveText([SCARLET, NG_PLUS]);
});

test("achievements move by keyboard drag and by pointer drag, only into their own zone", async ({ page }) => {
  await playerWithTrophies(page, "Showcase Dragger");

  // Keyboard: a gold dragged up past Featured stays on the shelf.
  await button(page, `Drag ${NG_PLUS}`).focus();
  await page.keyboard.press("Space");
  // A beat between presses, as a person types: each move re-measures the lists.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("ArrowUp");
    await page.waitForTimeout(120);
  }
  await page.keyboard.press("Space");
  await expect(names(featured(page))).toHaveText([ER_PLATINUM]);
  await expect(names(shelf(page))).toContainText([NG_PLUS]);

  // Pointer: drag a gold off the shelf into "Your achievements".
  const handle = button(page, `Drag ${SCARLET}`);
  const target = pool(page);
  await target.scrollIntoViewIfNeeded();
  const from = (await handle.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 20, from.y + 20, { steps: 5 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 15 });
  await page.mouse.up();
  await expect(names(pool(page))).toHaveText([FF7R_PLATINUM, SCARLET]);
});
