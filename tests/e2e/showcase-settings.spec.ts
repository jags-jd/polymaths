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

const ER = "elden-ring";
// Four silver (in data order) and two bronze bosses: the default features Placidusax.
// Placidusax also earns "Reached Crumbling Farum Azula" (silver, his area).
const BOSSES = [
  "er-boss-dragonlord-placidusax",
  "er-boss-messmer-the-impaler",
  "er-boss-bayle-the-dread",
  "er-boss-starscourge-radahn",
  "er-boss-godrick-the-grafted",
  "er-boss-margit-the-fell-omen",
];
const PLACIDUSAX = "Felled Dragonlord Placidusax";
const MESSMER = "Felled Messmer the Impaler";
const BAYLE = "Felled Bayle the Dread";
const FARUM = "Reached Crumbling Farum Azula";
const STARSCOURGE = "Felled Starscourge Radahn";
const GODRICK = "Felled Godrick the Grafted";
const MARGIT = "Felled Margit, the Fell Omen";

async function playerWithBosses(page: Page, name: string) {
  const user = await createOnboardedUser(name);
  const { error } = await admin.from("progress").insert(BOSSES.map((item_id) => ({ user_id: user.id, game_slug: ER, item_id, value: 1 })));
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
  const user = await playerWithBosses(page, "Showcase Chooser");
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("Your profile shows your best achievements automatically.", { exact: false })).toBeVisible();
  await expect(names(featured(page))).toHaveText([PLACIDUSAX]);
  await expect(names(shelf(page))).toHaveText([MESSMER, BAYLE, FARUM, STARSCOURGE, GODRICK, MARGIT]);
  await expect(showcase.getByRole("button", { name: "Save showcase" })).toBeDisabled();

  await page.getByRole("button", { name: `Feature ${MESSMER}` }).click();
  await page.getByRole("button", { name: `Remove ${MARGIT}` }).click();
  await expect(names(featured(page))).toHaveText([PLACIDUSAX, MESSMER]);
  await expect(names(pool(page))).toHaveText([MARGIT]);

  await showcase.getByRole("button", { name: "Save showcase" }).click();
  await expect(showcase.getByText("Showcase saved.")).toBeVisible();
  expect(await savedRows(user.id)).toEqual([
    { achievement_id: "er-ach-placidusax", position: 1, featured: true },
    { achievement_id: "er-ach-messmer", position: 2, featured: true },
    { achievement_id: "er-ach-bayle", position: 3, featured: false },
    { achievement_id: "er-ach-reached-farum-azula", position: 4, featured: false },
    { achievement_id: "er-ach-starscourge-radahn", position: 5, featured: false },
    { achievement_id: "er-ach-godrick", position: 6, featured: false },
  ]);

  await page.goto(`/u/${user.ign}`);
  await expect(page.getByRole("region", { name: "Featured achievements" }).getByText("1 / 2")).toBeVisible();
  await expect(page.getByRole("list", { name: "Shelf" }).getByRole("heading")).toHaveText([BAYLE, FARUM, STARSCOURGE, GODRICK]);
});

test("keeps to 4 featured, and goes back to the automatic best", async ({ page }) => {
  const user = await playerWithBosses(page, "Showcase Limits");
  for (const name of [MESSMER, BAYLE, STARSCOURGE]) await page.getByRole("button", { name: `Feature ${name}` }).click();
  await expect(names(featured(page))).toHaveCount(4);
  await expect(page.getByRole("button", { name: `Feature ${GODRICK}` })).toBeDisabled();

  const showcase = page.getByRole("region", { name: "Showcase" });
  await showcase.getByRole("button", { name: "Save showcase" }).click();
  await expect(showcase.getByText("Showcase saved.")).toBeVisible();
  expect((await savedRows(user.id)).filter((r) => r.featured)).toHaveLength(4);

  await showcase.getByRole("button", { name: "Use my best automatically" }).click();
  await expect(showcase.getByText("Your profile shows your best achievements again.")).toBeVisible();
  expect(await savedRows(user.id)).toEqual([]);
  await expect(names(featured(page))).toHaveText([PLACIDUSAX]);
});

test("achievements move by keyboard drag and by pointer drag", async ({ page }) => {
  await playerWithBosses(page, "Showcase Dragger");

  // Keyboard: pick up Godrick on the shelf, move it up into Featured, drop it.
  await page.getByRole("button", { name: `Drag ${GODRICK}` }).focus();
  await page.keyboard.press("Space");
  // A beat between presses, as a person types: each move re-measures the lists.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("ArrowUp");
    await page.waitForTimeout(120);
  }
  await page.keyboard.press("Space");
  await expect(names(featured(page))).toContainText([GODRICK]);
  await expect(names(shelf(page))).not.toContainText([GODRICK]);

  // Pointer: drag Margit off the shelf into "Your achievements".
  const handle = page.getByRole("button", { name: `Drag ${MARGIT}` });
  const target = pool(page);
  await target.scrollIntoViewIfNeeded();
  const from = (await handle.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 20, from.y + 20, { steps: 5 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 15 });
  await page.mouse.up();
  await expect(names(pool(page))).toHaveText([MARGIT]);
});
