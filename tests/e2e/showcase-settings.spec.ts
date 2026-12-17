import { expect, test, type Page } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Showcase settings, phase 0.5 step 4 — docs/decisions/2026-12-03-profile-achievements.md:
 * "Featured (up to 4)" and "Shelf", filled from earned achievements by drag
 * and drop or buttons, saved as one list; "Use my best automatically" goes
 * back to the default.
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

// Six golds in two games, in the default order: game order, then each game's own.
const ITEMS: [gameSlug: string, itemId: string, value: number][] = [
  ["elden-ring", "er-boss-promised-consort-radahn", 1],
  ["elden-ring", "er-boss-malenia-blade-of-miquella", 1],
  ["elden-ring", "er-collect-scadutree-fragments", 50],
  ["elden-ring", "er-collect-golden-seeds", 30],
  ["final-fantasy-vii-remake-intergrade", "ff7r-boss-weiss-the-immaculate-defeated", 1],
  ["final-fantasy-vii-remake-intergrade", "ff7r-boss-pride-and-joy-prototype-defeated", 1],
  // Bronze and silver: hidden, so never offered.
  ["elden-ring", "er-boss-godrick-the-grafted", 1],
  ["elden-ring", "er-boss-dragonlord-placidusax", 1],
];
const RADAHN = "Felled Promised Consort Radahn";
const MALENIA = "Felled Malenia, Blade of Miquella";
const FRAGMENTS = "50 Scadutree Fragments";
const SEEDS = "30 Golden Seeds";
const WEISS = "Weiss the Immaculate";
const PROTOTYPE = "Pride and Joy Prototype";

async function playerWithGolds(page: Page, name: string) {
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

test("starts from the automatic best; a saved choice shows on the profile", async ({ page }) => {
  const user = await playerWithGolds(page, "Showcase Chooser");
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("Your profile shows your best achievements automatically.", { exact: false })).toBeVisible();
  await expect(names(featured(page))).toHaveText([RADAHN]);
  await expect(names(shelf(page))).toHaveText([MALENIA, FRAGMENTS, SEEDS, WEISS, PROTOTYPE]);
  await expect(showcase.getByRole("button", { name: "Save showcase" })).toBeDisabled();

  await page.getByRole("button", { name: `Feature ${MALENIA}` }).click();
  await page.getByRole("button", { name: `Remove ${PROTOTYPE}` }).click();
  await expect(names(featured(page))).toHaveText([RADAHN, MALENIA]);
  await expect(names(pool(page))).toHaveText([PROTOTYPE]);

  await showcase.getByRole("button", { name: "Save showcase" }).click();
  await expect(showcase.getByText("Showcase saved.")).toBeVisible();
  expect(await savedRows(user.id)).toEqual([
    { achievement_id: "er-ach-promised-consort-radahn", position: 1, featured: true },
    { achievement_id: "er-ach-malenia", position: 2, featured: true },
    { achievement_id: "er-ach-scadutree-fragments-50", position: 3, featured: false },
    { achievement_id: "er-ach-golden-seeds-30", position: 4, featured: false },
    { achievement_id: "ff7r-ach-weiss", position: 5, featured: false },
  ]);

  await page.goto(`/u/${user.ign}`);
  await expect(page.getByRole("region", { name: "Featured achievements" }).getByText("1 / 2")).toBeVisible();
  await expect(page.getByRole("list", { name: "Shelf" }).getByRole("heading")).toHaveText([FRAGMENTS, SEEDS, WEISS]);
});

test("keeps to 4 featured, and goes back to the automatic best", async ({ page }) => {
  const user = await playerWithGolds(page, "Showcase Limits");
  for (const name of [MALENIA, FRAGMENTS, SEEDS]) await page.getByRole("button", { name: `Feature ${name}` }).click();
  await expect(names(featured(page))).toHaveCount(4);
  await expect(page.getByRole("button", { name: `Feature ${WEISS}` })).toBeDisabled();

  const showcase = page.getByRole("region", { name: "Showcase" });
  await showcase.getByRole("button", { name: "Save showcase" }).click();
  await expect(showcase.getByText("Showcase saved.")).toBeVisible();
  expect((await savedRows(user.id)).filter((r) => r.featured)).toHaveLength(4);

  await showcase.getByRole("button", { name: "Use my best automatically" }).click();
  await expect(showcase.getByText("Your profile shows your best achievements again.")).toBeVisible();
  expect(await savedRows(user.id)).toEqual([]);
  await expect(names(featured(page))).toHaveText([RADAHN]);
});

test("achievements move by keyboard drag and by pointer drag", async ({ page }) => {
  await playerWithGolds(page, "Showcase Dragger");

  // Keyboard: pick up Weiss on the shelf, move it up into Featured, drop it.
  await page.getByRole("button", { name: `Drag ${WEISS}` }).focus();
  await page.keyboard.press("Space");
  // A beat between presses, as a person types: each move re-measures the lists.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("ArrowUp");
    await page.waitForTimeout(120);
  }
  await page.keyboard.press("Space");
  await expect(names(featured(page))).toContainText([WEISS]);
  await expect(names(shelf(page))).not.toContainText([WEISS]);

  // Pointer: drag the Prototype off the shelf into "Your achievements".
  const handle = page.getByRole("button", { name: `Drag ${PROTOTYPE}` });
  const target = pool(page);
  await target.scrollIntoViewIfNeeded();
  const from = (await handle.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 20, from.y + 20, { steps: 5 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 15 });
  await page.mouse.up();
  await expect(names(pool(page))).toHaveText([PROTOTYPE]);
});
