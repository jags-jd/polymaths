import { expect, test } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * The profile showcase — docs/decisions/2026-12-03-profile-achievements.md and
 * docs/decisions/2026-12-17-gold-card-shelf.md: platinums in the featured
 * carousel (it only moves when asked), gold achievements with a card on the
 * shelf as their cards. (Spoiler cards: tests/unit/components/profile/showcase-cards.test.tsx.)
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

// Each earned by one tick.
const ER_PLATINUM = ["elden-ring", "er-milestone-platinum-trophy"] as const; // platinum "Platinum trophy"
const FF7R_PLATINUM = ["final-fantasy-vii-remake-intergrade", "ff7r-mastery-platinum"] as const; // platinum "Platinum Trophy"
const SCARLET = ["stellar-blade", "sb-extra-boss-scarlet"] as const; // gold with a card, "Scarlet defeated"
const NG_PLUS = ["stellar-blade", "sb-ngplus-complete"] as const; // gold with a card, "New Game+ finished"
const SEEDS = ["elden-ring", "er-collect-golden-seeds", 30] as const; // gold, no card: never shown
const FRAGMENTS = ["elden-ring", "er-collect-scadutree-fragments", 50] as const; // gold, no card: never shown
const GODRICK = ["elden-ring", "er-boss-godrick-the-grafted"] as const; // bronze: hidden

type Tick = readonly [gameSlug: string, itemId: string, value?: number];

async function tick(userId: string, ...ticks: Tick[]) {
  const { error } = await admin.from("progress").insert(ticks.map(([game_slug, item_id, value]) => ({ user_id: userId, game_slug, item_id, value: value ?? 1 })));
  if (error) throw error;
}

async function choose(userId: string, featured: string[], shelf: string[]) {
  const rows = [...featured, ...shelf].map((achievement_id, i) => ({ user_id: userId, achievement_id, position: i + 1, featured: i < featured.length }));
  const { error } = await admin.from("showcase").insert(rows);
  if (error) throw error;
}

test("with nothing chosen, the first platinum is featured and every gold with a card is on the shelf", async ({ page }) => {
  const owner = await createOnboardedUser("Default Owner");
  await tick(owner.id, ER_PLATINUM, SCARLET, NG_PLUS, SEEDS);

  await page.goto(`/u/${owner.ign}`);
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("3 achievements")).toBeVisible();
  const featured = showcase.getByRole("region", { name: "Featured achievements" });
  await expect(featured.getByRole("heading", { name: "Platinum trophy" })).toBeVisible();
  // One featured: no carousel controls.
  await expect(featured.getByRole("button", { name: "Next featured achievement" })).toHaveCount(0);

  // The shelf: each gold as its whole card, in game order.
  const shelf = showcase.getByRole("list", { name: "Shelf" });
  await expect(shelf.getByRole("article")).toHaveCount(2);
  await expect(shelf.getByRole("article", { name: "Gold: Scarlet defeated, Stellar Blade" })).toBeVisible();
  await expect(shelf.getByRole("article", { name: "Gold: New Game+ finished, Stellar Blade" })).toBeVisible();
  await expect(shelf.locator("img").first()).toHaveAttribute("src", /card-[0-9a-f]{10}\.webp/);

  // A gold without a card isn't shown anywhere.
  await expect(showcase.getByText("30 Golden Seeds")).toHaveCount(0);
});

test("a chosen showcase: platinums in a carousel, golds in the player's order", async ({ page }) => {
  const owner = await createOnboardedUser("Carousel Owner");
  await tick(owner.id, ER_PLATINUM, FF7R_PLATINUM, SCARLET, NG_PLUS);
  await choose(owner.id, ["ff7r-ach-platinum-trophy", "er-ach-platinum-trophy"], ["sb-ach-new-game-plus", "sb-ach-scarlet"]);

  await page.goto(`/u/${owner.ign}`);
  const featured = page.getByRole("region", { name: "Featured achievements" });
  await expect(featured.getByText("1 / 2")).toBeVisible();
  await expect(featured.getByRole("heading", { name: "Platinum Trophy", exact: true })).toBeVisible();

  await featured.getByRole("button", { name: "Next featured achievement" }).click();
  await expect(featured.getByText("2 / 2")).toBeVisible();
  await expect(featured.getByRole("heading", { name: "Platinum trophy", exact: true })).toBeInViewport();
  await expect(featured.getByRole("button", { name: "Next featured achievement" })).toBeDisabled();

  // Arrow keys move it too.
  await featured.getByRole("button", { name: "Previous featured achievement" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(featured.getByText("1 / 2")).toBeVisible();

  // It never moves by itself.
  await page.waitForTimeout(1500);
  await expect(featured.getByText("1 / 2")).toBeVisible();

  const labels = await page.getByRole("list", { name: "Shelf" }).getByRole("article").evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
  expect(labels).toEqual(["Gold: New Game+ finished, Stellar Blade", "Gold: Scarlet defeated, Stellar Blade"]);
});

test("golds without a card, golds saved as featured, and bronze never take a platinum's place", async ({ page }) => {
  const owner = await createOnboardedUser("Hidden Tiers");
  await tick(owner.id, GODRICK, SEEDS, SCARLET, FRAGMENTS);
  // Saved before the 2026-12-17 rules: a gold as featured and golds without cards.
  await choose(owner.id, ["sb-ach-scarlet", "er-ach-godrick"], ["er-ach-golden-seeds-30", "er-ach-scadutree-fragments-50"]);

  await page.goto(`/u/${owner.ign}`);
  const showcase = page.getByRole("region", { name: "Showcase" });
  await expect(showcase.getByText("1 achievement", { exact: true })).toBeVisible();
  // The gold moves to the shelf; there's no carousel.
  await expect(showcase.getByRole("region", { name: "Featured achievements" })).toHaveCount(0);
  await expect(showcase.getByRole("list", { name: "Shelf" }).getByRole("article", { name: "Gold: Scarlet defeated, Stellar Blade" })).toBeVisible();
  await expect(showcase.getByText(/Godrick|Golden Seeds|Scadutree|Spoiler/)).toHaveCount(0);
});

test("the owner sees their own platinum; a player with nothing earned gets a plain line", async ({ page, context }) => {
  const owner = await createOnboardedUser("Platinum Owner");
  await tick(owner.id, ER_PLATINUM);
  await signInAs(context, owner);

  await page.goto(`/u/${owner.ign}`);
  await expect(page.getByRole("region", { name: "Featured achievements" }).getByRole("heading", { name: "Platinum trophy" })).toBeVisible();

  const empty = await createOnboardedUser("Empty Shelf");
  await page.goto(`/u/${empty.ign}`);
  await expect(page.getByRole("region", { name: "Showcase" }).getByText("Empty Shelf hasn't earned an achievement yet.")).toBeVisible();
});
