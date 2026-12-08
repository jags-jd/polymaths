import { expect, test } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Profile looks, phase 0.5 step 5 (#25) — docs/decisions/2026-12-03-public-profiles-scope.md,
 * "Profile themes": a player picks a look in settings and their public profile
 * takes it, for everyone. Since 2026-12-08 (Jan; docs/decisions/2026-12-08-simpler-profile-look.md)
 * the look (Default or Yoshi) and the section order are the only choices.
 * The site header stays the same white bar whatever the look (Jan, 2026-12-07).
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const WHITE_HEADER = "rgb(255, 255, 255)";
const YOSHI = "Yoshi's Crafted World";

test("a player picks the Yoshi look and their profile shows it", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Look Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const save = look.getByRole("button", { name: "Save look" });
  await expect(look.getByRole("radio", { name: "Default" })).toBeChecked();
  // Nothing to save until something changes.
  await expect(save).toBeDisabled();

  await look.getByText(YOSHI).click();
  await expect(look.getByRole("radio", { name: YOSHI })).toBeChecked();
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");

  // Stored as structured options, nothing else.
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "yoshi" });

  // The header is white everywhere.
  await expect(page.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);

  // A signed-out visitor sees the profile in the look; the header stays white.
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.getByRole("heading", { level: 1, name: "Look Player" })).toBeVisible();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "yoshi");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(visitor.getByRole("heading", { level: 1 })).toHaveCSS("font-family", /Nunito/);
  // Cardboard craft (Jan, 2026-12-08): a cut-paper hillside in the band, no red rule under it,
  // stitched panels and section titles on green felt labels.
  await expect(visitor.locator("[data-pf-scene='sun']")).toBeVisible();
  await expect(visitor.locator("[data-pf-scene='sun']").locator("xpath=..")).toHaveCSS("border-bottom-style", "none");
  const panel = visitor.locator("[data-pf='panel']").filter({ has: visitor.getByRole("heading", { level: 2, name: "Showcase" }) });
  expect(await panel.evaluate((el) => getComputedStyle(el, "::after").borderTopStyle)).toBe("dashed");
  await expect(panel.locator("[data-pf='label']")).toHaveCSS("background-color", "rgb(46, 125, 50)");
  await expect(panel.locator("[data-pf='label']")).toHaveCSS("color", "rgb(255, 255, 255)");

  // Back to the default look.
  await page.reload();
  await look.getByText("Default").click();
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  await visitor.reload();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  // The default look draws no scene and no stitching.
  await expect(visitor.locator("[data-pf-scene='sun']")).toBeHidden();
  await visitor.close();
});

test("settings offers only Default and Yoshi, and no accent, background or font", async ({ page, context }) => {
  const player = await createOnboardedUser("Few Choices");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  await expect(look.getByRole("radio")).toHaveCount(2);
  await expect(look.getByRole("radio", { name: "Default" })).toHaveCount(1);
  await expect(look.getByRole("radio", { name: YOSHI })).toHaveCount(1);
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
  await look.getByText(YOSHI).click();
  await expect(preview).toHaveAttribute("data-preset", "yoshi");
  await expect(preview.locator(".site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(preview.locator("h1")).toHaveCSS("font-family", /Nunito/);
  await expect(page.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).not.toHaveCSS("font-family", /Nunito/);

  // Not saved: visitors still see the default look.
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "default");

  // Saved: the profile matches the preview.
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  await visitor.reload();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "yoshi");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await visitor.close();

  // Leaving without saving changes nothing.
  await look.getByText("Default").click();
  await expect(preview).toHaveAttribute("data-preset", "default");
  await page.reload();
  await expect(look.getByRole("radio", { name: YOSHI })).toBeChecked();
  await expect(preview).toHaveAttribute("data-preset", "yoshi");
});

test("sections are reordered with the keyboard; the preview and then the profile follow", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Order Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const list = look.getByRole("list", { name: "Section order" });
  const listOrder = () => list.locator("li[data-section]").evaluateAll((items) => items.map((li) => li.getAttribute("data-section")));
  const previewTitles = () => look.locator("[data-profile-preview] h2").allTextContents();
  await expect.poll(listOrder).toEqual(["showcase", "games", "bio"]);

  // Keyboard drag: pick up About, move it up twice, drop it (dnd-kit re-measures after each move).
  await list.getByRole("button", { name: "Drag About" }).focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(150);
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(150);
  await page.keyboard.press("Space");
  await expect.poll(listOrder).toEqual(["bio", "showcase", "games"]);
  await expect.poll(previewTitles).toEqual(["About", "Showcase", "Games"]);

  // The arrow buttons work too.
  await list.getByRole("button", { name: "Move Games up" }).click();
  await expect.poll(listOrder).toEqual(["bio", "games", "showcase"]);
  await expect(list.getByRole("button", { name: "Move About up" })).toBeDisabled();

  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "default", sectionOrder: ["bio", "games", "showcase"] });

  // The profile renders them in that order (DOM order, so reading order matches).
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.getByRole("heading", { level: 1, name: "Order Player" })).toBeVisible();
  expect(await visitor.locator("main h2").allTextContents()).toEqual(["About", "Games", "Showcase"]);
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

test("a hidden look and the old accent, background and font show as the default look, and stay stored", async ({ page, context }) => {
  const player = await createOnboardedUser("Old Look");
  // Saved before 2026-12-08, when players could pick these.
  const old = { preset: "souls", accentColor: "#C9A25A", background: "dots", font: "pixel", sectionOrder: ["bio", "showcase", "games"] };
  await admin.from("profiles").update({ theme: old }).eq("id", player.id);

  await page.goto(`/u/${player.ign}`);
  const name = page.getByRole("heading", { level: 1, name: "Old Look" });
  await expect(name).toBeVisible();
  await expect(page.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
  // The default look's own title font, not the old pick; the saved order still applies.
  await expect(name).toHaveCSS("font-family", /Space Grotesk/);
  expect(await page.locator("main h2").allTextContents()).toEqual(["About", "Showcase", "Games"]);

  // Saving a look keeps the old values in storage (ignored, not deleted).
  await signInAs(context, player);
  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  await expect(look.getByRole("radio", { name: "Default" })).toBeChecked();
  await look.getByText(YOSHI).click();
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ ...old, preset: "yoshi" });
});
