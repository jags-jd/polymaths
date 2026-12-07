import { expect, test, type Page } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Public profiles, phase 0.5 step 2 — docs/decisions/2026-12-03-public-profiles-scope.md:
 * the profile page, another player's read-only checklist, and the spoiler rule
 * there (the VIEWER's progress decides, never the owner's).
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const ER = "elden-ring";
const ROUNDTABLE = { id: "er-milestone-roundtable-hold", button: "Arrive at Roundtable Hold: Done" };
// A spoiler entry (Milestones): blurred until the viewer finishes or reveals it.
const AFLAME = { id: "er-milestone-erdtree-aflame", name: "Set the Erdtree aflame" };

async function tick(userId: string, ...itemIds: string[]) {
  const { error } = await admin.from("progress").insert(itemIds.map((item_id) => ({ user_id: userId, game_slug: ER, item_id, value: 1 })));
  if (error) throw error;
}

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
}

test("a profile shows the player, their totals and a box per started game", async ({ page }) => {
  const owner = await createOnboardedUser("Profile Owner");
  await admin.from("profiles").update({ bio: "Line one.\n<b>not bold</b>" }).eq("id", owner.id);
  await tick(owner.id, ROUNDTABLE.id, AFLAME.id);

  await page.goto(`/u/${owner.ign}`);
  await expect(page).toHaveTitle(`Profile Owner (@${owner.ign}) · Polymaths`);
  await expect(page.getByRole("heading", { level: 1, name: "Profile Owner" })).toBeVisible();
  await expect(page.getByText(`@${owner.ign}`, { exact: true })).toBeVisible();
  await expect(page.getByText("game started", { exact: true })).toBeVisible();
  await expect(page.getByText("things done", { exact: true })).toBeVisible();
  // Bio is plain text: the tag is shown, not rendered.
  await expect(page.getByText("<b>not bold</b>")).toBeVisible();

  const games = page.getByRole("region", { name: "Games" });
  await expect(games.getByRole("link")).toHaveCount(1);
  await games.getByRole("link", { name: /^Elden Ring, 0%\. View Profile Owner's checklist$/ }).click();
  await expect(page).toHaveURL(`/u/${owner.ign}/games/${ER}`);
  await noHorizontalScroll(page);
});

test("another player's checklist is read-only and shows their ticks", async ({ page, context }) => {
  const owner = await createOnboardedUser("List Owner");
  await tick(owner.id, ROUNDTABLE.id);
  const viewer = await createOnboardedUser("List Viewer");
  await signInAs(context, viewer);

  await page.goto(`/u/${owner.ign}/games/${ER}`);
  await expect(page.getByText("Viewing List Owner's progress")).toBeVisible();
  const done = page.getByRole("button", { name: ROUNDTABLE.button });
  await expect(done).toHaveAttribute("aria-pressed", "true");

  // Pointers can't press it; the keyboard gets an explanation. Nothing saves.
  await expect(done).toHaveCSS("pointer-events", "none");
  await done.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("This is List Owner's checklist, so it's read-only.")).toBeVisible();
  await expect(done).toHaveAttribute("aria-pressed", "true");
  const { data } = await admin.from("progress").select("item_id").eq("user_id", viewer.id);
  expect(data).toEqual([]);

  await page.getByRole("link", { name: "← Back to List Owner's profile" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "List Owner" })).toBeVisible();
});

test("spoilers follow the viewer's progress, not the owner's", async ({ page, context }) => {
  const owner = await createOnboardedUser("Spoiler Owner");
  await tick(owner.id, AFLAME.id);
  const url = `/u/${owner.ign}/games/${ER}`;

  // A visitor: the owner finished it, but it stays blurred.
  await page.goto(url);
  const milestones = page.locator("#er-milestones");
  await expect(milestones.getByText(AFLAME.name)).toHaveCount(0);
  await expect(milestones.getByRole("button", { name: "Hidden spoiler. Reveal it" })).toHaveCount(1);
  // Search can't find it either.
  await page.getByRole("searchbox", { name: "Search this checklist" }).fill("Erdtree aflame");
  await expect(page.getByRole("button", { name: new RegExp(AFLAME.name) })).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Search this checklist" }).fill("Roundtable");
  await expect(page.getByRole("list", { name: "Search results" }).getByRole("button", { name: /Arrive at Roundtable Hold/ })).toBeVisible();

  // A viewer who finished it themselves sees it.
  const viewer = await createOnboardedUser("Spoiler Viewer");
  await tick(viewer.id, AFLAME.id);
  await signInAs(context, viewer);
  await page.goto(url);
  await expect(milestones.getByRole("button", { name: `${AFLAME.name}: Done` })).toHaveAttribute("aria-pressed", "true");
});

test("an unstarted game opens at 0%, your own opens the editable list, and unknown players 404", async ({ page, context }) => {
  const owner = await createOnboardedUser("Fresh Owner");
  await page.goto(`/u/${owner.ign}/games/stellar-blade`);
  await expect(page.getByText("Fresh Owner hasn't started this game yet.")).toBeVisible();
  await expect(page.getByText("0 of 340 done.")).toBeVisible();

  await page.goto(`/u/${owner.ign}`);
  await expect(page.getByText("Fresh Owner hasn't started a game yet.")).toBeVisible();

  await page.goto("/u/nobody_by_this_name");
  await expect(page.getByText("This page could not be found")).toBeVisible();

  await signInAs(context, owner);
  await page.goto(`/u/${owner.ign}/games/${ER}`);
  await expect(page).toHaveURL(`/games/${ER}`);

  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "My profile" }).click();
  await expect(page).toHaveURL(`/u/${owner.ign}`);
});
