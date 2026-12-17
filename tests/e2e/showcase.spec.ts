import { expect, test } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * The profile showcase, phase 0.5 step 4 — docs/decisions/2026-12-03-profile-achievements.md:
 * the default (best achievement featured), a chosen showcase as a carousel
 * that only moves when asked, and spoilers that follow the VIEWER.
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const ER = "elden-ring";
const FRAGMENTS = "er-collect-scadutree-fragments"; // gold, a meter to 50
const SEEDS = "er-collect-golden-seeds"; // gold, a meter to 30
const MALENIA = "er-boss-malenia-blade-of-miquella"; // gold, a spoiler entry
const GODRICK = "er-boss-godrick-the-grafted"; // bronze: hidden
const PLACIDUSAX = "er-boss-dragonlord-placidusax"; // silver: hidden
const VALUES: Record<string, number> = { [FRAGMENTS]: 50, [SEEDS]: 30 };

async function tick(userId: string, ...itemIds: string[]) {
  const { error } = await admin.from("progress").insert(itemIds.map((item_id) => ({ user_id: userId, game_slug: ER, item_id, value: VALUES[item_id] ?? 1 })));
  if (error) throw error;
}

async function choose(userId: string, featured: string[], shelf: string[]) {
  const rows = [...featured, ...shelf].map((achievement_id, i) => ({ user_id: userId, achievement_id, position: i + 1, featured: i < featured.length }));
  const { error } = await admin.from("showcase").insert(rows);
  if (error) throw error;
}

test("with nothing chosen, the best achievement is featured and the rest sit on the shelf", async ({ page }) => {
  const owner = await createOnboardedUser("Default Owner");
  await tick(owner.id, FRAGMENTS, SEEDS);

  await page.goto(`/u/${owner.ign}`);
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("2 achievements")).toBeVisible();
  const featured = showcase.getByRole("region", { name: "Featured achievements" });
  await expect(featured.getByRole("heading", { name: "50 Scadutree Fragments" })).toBeVisible();
  // One featured: no carousel controls.
  await expect(featured.getByRole("button", { name: "Next featured achievement" })).toHaveCount(0);
  await expect(showcase.getByRole("list", { name: "Shelf" }).getByRole("heading", { name: "30 Golden Seeds" })).toBeVisible();

  // Jan's trophy images, not icons (2026-12-08), on the featured card and the shelf.
  const trophy = /trophies(%2F|\/)(bronze|silver|gold|platinum)\.webp/;
  await expect(featured.locator("img").first()).toHaveAttribute("src", trophy);
  const card = showcase.getByRole("list", { name: "Shelf" }).getByRole("article").first();
  await expect(card.locator("img")).toHaveAttribute("src", trophy);
  // Hover firms up the tier plate's border (only where a pointer can hover: not the phone project).
  if (test.info().project.name !== "desktop") return;
  const border = () => card.evaluate((el) => getComputedStyle(el).borderTopColor);
  const before = await border();
  await card.hover();
  await expect.poll(border).not.toBe(before);
});

test("a chosen showcase is a carousel; spoilers stay hidden from visitors until revealed", async ({ page }) => {
  const owner = await createOnboardedUser("Carousel Owner");
  await tick(owner.id, FRAGMENTS, SEEDS, MALENIA);
  await choose(owner.id, ["er-ach-malenia", "er-ach-scadutree-fragments-50"], ["er-ach-golden-seeds-30"]);

  await page.goto(`/u/${owner.ign}`);
  const featured = page.getByRole("region", { name: "Featured achievements" });
  await expect(featured.getByText("1 / 2")).toBeVisible();
  // A signed-out visitor hasn't beaten Malenia: the first card is a spoiler.
  await expect(featured.getByRole("button", { name: "Spoiler, Gold, Elden Ring. Reveal" })).toBeVisible();
  await expect(page.getByText("Felled Malenia, Blade of Miquella")).toHaveCount(0);

  await featured.getByRole("button", { name: "Next featured achievement" }).click();
  await expect(featured.getByText("2 / 2")).toBeVisible();
  await expect(featured.getByRole("heading", { name: "50 Scadutree Fragments" })).toBeInViewport();
  await expect(featured.getByRole("button", { name: "Next featured achievement" })).toBeDisabled();

  // Arrow keys move it too.
  await featured.getByRole("button", { name: "Previous featured achievement" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect(featured.getByText("1 / 2")).toBeVisible();

  // It never moves by itself.
  await page.waitForTimeout(1500);
  await expect(featured.getByText("1 / 2")).toBeVisible();

  await featured.getByRole("button", { name: "Spoiler, Gold, Elden Ring. Reveal" }).click();
  await expect(featured.getByRole("heading", { name: "Felled Malenia, Blade of Miquella" })).toBeVisible();
});

test("bronze and silver achievements never show, even when chosen before", async ({ page }) => {
  const owner = await createOnboardedUser("Hidden Tiers");
  await tick(owner.id, GODRICK, PLACIDUSAX, SEEDS);
  await choose(owner.id, ["er-ach-godrick"], ["er-ach-placidusax", "er-ach-golden-seeds-30"]);

  await page.goto(`/u/${owner.ign}`);
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("1 achievement", { exact: true })).toBeVisible();
  await expect(showcase.getByRole("heading", { name: "30 Golden Seeds" })).toBeVisible();
  await expect(showcase.getByText(/Godrick|Placidusax|Spoiler/)).toHaveCount(0);
});

test("the owner sees their own spoilers; a player with nothing earned gets a plain line", async ({ page, context }) => {
  const owner = await createOnboardedUser("Spoiler Owner");
  await tick(owner.id, MALENIA);
  await signInAs(context, owner);

  await page.goto(`/u/${owner.ign}`);
  await expect(page.getByRole("region", { name: "Featured achievements" }).getByRole("heading", { name: "Felled Malenia, Blade of Miquella" })).toBeVisible();

  const empty = await createOnboardedUser("Empty Shelf");
  await page.goto(`/u/${empty.ign}`);
  await expect(page.getByRole("region", { name: "Showcase" }).getByText("Empty Shelf hasn't earned an achievement yet.")).toBeVisible();
});
