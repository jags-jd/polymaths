import { expect, test, type Page } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON, uniqueIgn } from "./support/local-supabase";

/**
 * Profile settings, phase 0.5 step 3 — docs/decisions/2026-12-03-public-profiles-scope.md:
 * display name, bio, the photo option, and IGN changes (once per 30 days,
 * old address gone at once). The database's side is in supabase/tests/.
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);

const PHOTO = "https://example.test/photo.png";
const PNG_1PX = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
test.afterAll(deleteTestUsers);

/** Images in the visible page (Next keeps the previous page mounted, hidden, after client navigation). */
// Not counting the live preview of the profile (its avatar is the same photo).
const mainImages = (page: Page) => page.locator("main").filter({ visible: true }).locator("img:not([data-profile-preview] img)");

test("signed-out visitors are sent to sign in, then back to settings", async ({ page }) => {
  await page.goto("/settings/profile");
  await expect(page).toHaveURL("/login?next=%2Fsettings%2Fprofile");
});

test("a player edits their name, bio and photo option, and the profile shows them", async ({ page, context }) => {
  const player = await createOnboardedUser("Settings Player");
  await admin.from("profiles").update({ avatar_url: PHOTO }).eq("id", player.id);
  // Serve the "photo", so the tests can tell a shown photo from initials.
  await context.route(PHOTO, (route) => route.fulfill({ contentType: "image/png", body: Buffer.from(PNG_1PX, "base64") }));
  await signInAs(context, player);

  // Reached from the avatar menu and from "Edit profile" on your own profile.
  await page.goto(`/u/${player.ign}`);
  await page.getByRole("button", { name: "Account menu" }).click();
  await expect(page.getByRole("menuitem", { name: "Settings" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Edit profile" }).click();
  await expect(page).toHaveURL("/settings/profile");
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await expect(mainImages(page)).toHaveCount(1);

  await page.getByLabel("Display name").fill("  Renamed   Player ");
  await page.getByLabel("Bio").fill("Hunting every Dragon Coin.\nOne world at a time.");
  await expect(page.getByText("47 / 300")).toBeVisible();
  const initials = page.getByRole("switch", { name: "Use initials instead of my photo" });
  await expect(initials).toHaveAttribute("aria-checked", "false");
  await initials.click();
  await expect(initials).toHaveAttribute("aria-checked", "true");
  // The preview switches to initials before saving.
  await expect(mainImages(page)).toHaveCount(0);

  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator("form").getByRole("status")).toContainText("Saved.");
  // The saved (tidied) name is shown, and the header follows at once.
  await expect(page.getByLabel("Display name")).toHaveValue("Renamed Player");

  // Initials hide the photo from the API too: no URL is stored.
  const { data } = await admin.from("profiles").select("display_name, bio, use_initials, avatar_url").eq("id", player.id).single();
  expect(data).toEqual({ display_name: "Renamed Player", bio: "Hunting every Dragon Coin.\nOne world at a time.", use_initials: true, avatar_url: null });

  await page.locator("form").getByRole("status").getByRole("link", { name: "View my profile" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Renamed Player" })).toBeVisible();
  // The bio sits under the name in the header (About was removed, 2026-12-17).
  await expect(page.getByRole("region", { name: "Renamed Player" }).getByText("One world at a time.")).toBeVisible();
  await expect(page.getByRole("region", { name: "About" })).toHaveCount(0);
  // Initials, no photo, in the profile and in the header.
  await expect(mainImages(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Account menu" }).locator("img")).toHaveCount(0);
});

test("Edit profile shows only on your own profile", async ({ page, context }) => {
  const owner = await createOnboardedUser("Someone Else");
  const viewer = await createOnboardedUser("A Viewer");
  await signInAs(context, viewer);
  await page.goto(`/u/${owner.ign}`);
  await expect(page.getByRole("heading", { level: 1, name: "Someone Else" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit profile" })).toHaveCount(0);
});

test("changing the IGN moves the profile and locks the IGN for 30 days", async ({ page, context }) => {
  const player = await createOnboardedUser("Ign Changer");
  const taken = await createOnboardedUser("Ign Owner");
  await signInAs(context, player);
  await page.goto("/settings/profile");

  const ign = page.getByLabel("IGN (in-game name)");
  await ign.fill(taken.ign.toUpperCase());
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("That IGN is taken. Try another.")).toBeVisible();

  const newIgn = uniqueIgn();
  await ign.fill(newIgn);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.locator("form").getByRole("status")).toContainText("Saved.");
  await expect(page.getByText(/You changed your IGN recently\. You can change it again on \w+ \d+, \d{4}\./)).toBeVisible();
  await expect(ign).toHaveAttribute("readonly", "");

  // The old address is gone at once; the new one works.
  await page.goto(`/u/${player.ign}`);
  await expect(page.getByText("This page could not be found")).toBeVisible();
  await page.goto(`/u/${newIgn}`);
  await expect(page.getByRole("heading", { level: 1, name: "Ign Changer" })).toBeVisible();
});
