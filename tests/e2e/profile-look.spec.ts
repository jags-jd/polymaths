import { expect, test } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Profile looks, phase 0.5 step 5 (#25) — docs/decisions/2026-12-03-public-profiles-scope.md,
 * "Profile themes": a player picks a look in settings and their public profile
 * takes it, for everyone. Since 2026-12-17 (Jan; docs/decisions/2026-12-17-paper-profile-looks.md)
 * the looks are Big type (the default), Player card and Sticker sheet; Yoshi
 * is hidden, and About is no longer a section. The look and the section
 * order are the only choices. The site header stays the same white bar
 * whatever the look (Jan, 2026-12-07).
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const WHITE_HEADER = "rgb(255, 255, 255)";
/** The logo red behind the Player card. */
const CARD_RED = "rgb(227, 38, 43)";

test("a player picks the Player card look and their profile shows it", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Look Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const save = look.getByRole("button", { name: "Save look" });
  await expect(look.getByRole("radio", { name: "Big type" })).toBeChecked();
  // Nothing to save until something changes.
  await expect(save).toBeDisabled();

  await look.getByText("Player card").click();
  await expect(look.getByRole("radio", { name: "Player card" })).toBeChecked();
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");

  // Stored as structured options, nothing else.
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "card" });

  // The header is white everywhere.
  await expect(page.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);

  // A signed-out visitor sees the profile in the look; the header stays white.
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  const name = visitor.getByRole("heading", { level: 1, name: "Look Player" });
  await expect(name).toBeVisible();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "card");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  // The red card with Tektur lettering and a "Player" kicker.
  await expect(name).toHaveCSS("font-family", /Tektur/);
  await expect(visitor.locator("[data-hero]")).toHaveCSS("background-color", CARD_RED);
  await expect(visitor.getByText("Player", { exact: true })).toBeVisible();

  // Back to Big type.
  await page.reload();
  await look.getByText("Big type").click();
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  await visitor.reload();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(name).toHaveCSS("font-family", /Bricolage/);
  // No card: the name sits straight on the paper; the kicker is Player card's own.
  await expect(visitor.locator("[data-hero]")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(visitor.getByText("Player", { exact: true })).toBeHidden();
  await visitor.close();
});

test("settings offers the three paper looks only (no Yoshi), and no accent, background or font", async ({ page, context }) => {
  const player = await createOnboardedUser("Few Choices");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  await expect(look.getByRole("radio")).toHaveCount(3);
  for (const name of ["Big type", "Player card", "Sticker sheet"]) await expect(look.getByRole("radio", { name })).toHaveCount(1);
  await expect(look.getByRole("radio", { name: "Yoshi's Crafted World" })).toHaveCount(0);
  for (const gone of ["Accent colour", "Background", "Display font"]) await expect(look.getByText(gone, { exact: true })).toHaveCount(0);
  await expect(look.getByLabel("Hex")).toHaveCount(0);
  // The section order stays.
  await expect(look.getByRole("list", { name: "Section order" })).toBeVisible();
});

test("the live preview follows the choice before Save; the profile changes only after", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Preview Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const preview = look.locator("[data-profile-preview] [data-preset]");
  // The player's own profile, in miniature (inert: not in the accessibility tree, so found by text).
  await expect(preview).toHaveAttribute("data-preset", "default");
  await expect(preview.getByText("Preview Player", { exact: true })).toBeVisible();
  await expect(preview.locator(".site-header")).toHaveCSS("background-color", WHITE_HEADER);

  // Picking a look restyles the preview at once, and only the preview.
  await look.getByText("Sticker sheet").click();
  await expect(preview).toHaveAttribute("data-preset", "stickers");
  await expect(preview.locator(".site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(preview.locator("h1")).toHaveCSS("font-family", /Tektur/);
  await expect(page.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).not.toHaveCSS("font-family", /Tektur/);

  // Not saved: visitors still see the default look.
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "default");

  // Saved: the profile matches the preview.
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  await visitor.reload();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "stickers");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await visitor.close();

  // Leaving without saving changes nothing.
  await look.getByText("Big type").click();
  await expect(preview).toHaveAttribute("data-preset", "default");
  await page.reload();
  await expect(look.getByRole("radio", { name: "Sticker sheet" })).toBeChecked();
  await expect(preview).toHaveAttribute("data-preset", "stickers");
});

test("sections are reordered with the keyboard; the preview and then the profile follow", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Order Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const list = look.getByRole("list", { name: "Section order" });
  const listOrder = () => list.locator("li[data-section]").evaluateAll((items) => items.map((li) => li.getAttribute("data-section")));
  const previewTitles = () => look.locator("[data-profile-preview] h2").allTextContents();
  // About is no longer a section (2026-12-17).
  await expect.poll(listOrder).toEqual(["showcase", "games"]);

  // Keyboard drag: pick up Games, move it up, drop it (dnd-kit re-measures after each move).
  await list.getByRole("button", { name: "Drag Games" }).focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(150);
  await page.keyboard.press("Space");
  await expect.poll(listOrder).toEqual(["games", "showcase"]);
  await expect.poll(previewTitles).toEqual(["Games", "Showcase"]);
  await expect(list.getByRole("button", { name: "Move Games up" })).toBeDisabled();

  // The arrow buttons work too: there and back.
  await list.getByRole("button", { name: "Move Showcase up" }).click();
  await expect.poll(listOrder).toEqual(["showcase", "games"]);
  await list.getByRole("button", { name: "Move Games up" }).click();
  await expect.poll(listOrder).toEqual(["games", "showcase"]);

  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "default", sectionOrder: ["games", "showcase"] });

  // The profile renders them in that order (DOM order, so reading order matches).
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.getByRole("heading", { level: 1, name: "Order Player" })).toBeVisible();
  expect(await visitor.locator("main h2").allTextContents()).toEqual(["Games", "Showcase"]);
  await visitor.close();
});

test("a stored theme it doesn't know shows the default look instead of failing", async ({ page }) => {
  const player = await createOnboardedUser("Odd Theme");
  // Written straight through the API (the column only requires an object).
  await admin.from("profiles").update({ theme: { preset: "vaporwave", css: "body{display:none}" } }).eq("id", player.id);

  await page.goto(`/u/${player.ign}`);
  await expect(page.getByRole("heading", { level: 1, name: "Odd Theme" })).toBeVisible();
  await expect(page.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
});

test("hidden looks (Yoshi too), the old accent, background and font, and About show as Big type, and stay stored", async ({ page, context }) => {
  const player = await createOnboardedUser("Old Look");
  // Saved before 2026-12-08 (accent, background, font) and before 2026-12-17 (About, Yoshi).
  const old = { preset: "souls", accentColor: "#C9A25A", background: "dots", font: "pixel", sectionOrder: ["bio", "games", "showcase"] };
  await admin.from("profiles").update({ theme: old }).eq("id", player.id);

  await page.goto(`/u/${player.ign}`);
  const name = page.getByRole("heading", { level: 1, name: "Old Look" });
  await expect(name).toBeVisible();
  await expect(page.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
  // Big type's own title font, not the old pick; the saved order still applies, without About.
  await expect(name).toHaveCSS("font-family", /Bricolage/);
  expect(await page.locator("main h2").allTextContents()).toEqual(["Games", "Showcase"]);

  // A profile saved in Yoshi shows as Big type too.
  await admin.from("profiles").update({ theme: { preset: "yoshi" } }).eq("id", player.id);
  await page.reload();
  await expect(page.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
  await expect(page.locator("[data-pf-scene='sun']")).toBeHidden();
  await admin.from("profiles").update({ theme: old }).eq("id", player.id);

  // Saving a look keeps the old values in storage (ignored, not deleted).
  await signInAs(context, player);
  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  await expect(look.getByRole("radio", { name: "Big type" })).toBeChecked();
  await look.getByText("Player card").click();
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  // The order the settings form sent (About dropped) replaces the stored one.
  expect(data?.theme).toEqual({ ...old, preset: "card", sectionOrder: ["games", "showcase"] });
});
