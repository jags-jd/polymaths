import { expect, test } from "@playwright/test";

import { admin, canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * Profile looks, phase 0.5 step 5 (#25) — docs/decisions/2026-12-03-public-profiles-scope.md,
 * "Profile themes": a player picks a preset in settings and their public profile
 * takes that look, for everyone. The site header stays the same white bar
 * whatever the look (Jan, 2026-12-07).
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const WHITE_HEADER = "rgb(255, 255, 255)";

test("a player picks the Super Mario World look and their profile shows it", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Look Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const save = look.getByRole("button", { name: "Save look" });
  await expect(look.getByRole("radio", { name: "Default" })).toBeChecked();
  // Nothing to save until something changes.
  await expect(save).toBeDisabled();

  await look.getByText("Super Mario World").click();
  await expect(look.getByRole("radio", { name: "Super Mario World" })).toBeChecked();
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");

  // Stored as structured options, nothing else.
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "smw" });

  // The header is white everywhere.
  await expect(page.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);

  // A signed-out visitor sees the profile in the preset; the header stays white.
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.getByRole("heading", { level: 1, name: "Look Player" })).toBeVisible();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "smw");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  // Super Mario World's fixed fonts: Press Start 2P for titles, Pixelify Sans for the rest.
  await expect(visitor.getByRole("heading", { level: 1 })).toHaveCSS("font-family", /Press Start 2P/);
  await expect(visitor.getByText(`@${player.ign}`, { exact: true })).toHaveCSS("font-family", /Pixelify Sans/);

  // Back to the default look.
  await page.reload();
  await look.getByText("Default").click();
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  await visitor.reload();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "default");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await visitor.close();
});

test("settings offers all six looks, and Elden Ring's has its own touches", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Tarnished One");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  for (const name of ["Default", "Super Mario World", "Yoshi's Crafted World", "Stellar Blade", "Elden Ring", "FF7 Remake"]) {
    await expect(look.getByRole("radio", { name })).toHaveCount(1);
  }
  await look.getByText("Elden Ring").click();
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");

  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  const name = visitor.getByRole("heading", { level: 1, name: "Tarnished One" });
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "souls");
  await expect(name).toHaveCSS("font-family", /Cinzel/);
  await expect(name).toHaveCSS("text-transform", "uppercase");
  await expect(visitor.locator("header.site-header").getByRole("img", { name: "Polymaths" })).toBeVisible();
  // The ornament under the name.
  await expect(visitor.locator("main svg[viewBox='0 0 150 10']")).toBeVisible();

  // So does a game page.
  await visitor.goto("/games/elden-ring");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await visitor.close();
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

  // Picking a preset restyles the preview at once, and only the preview.
  await look.getByText("Super Mario World").click();
  await expect(preview).toHaveAttribute("data-preset", "smw");
  await expect(preview.locator(".site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(preview.locator("h1")).toHaveCSS("font-family", /Press Start 2P/);
  await expect(page.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).not.toHaveCSS("font-family", /Press Start 2P/);

  // Not saved: visitors still see the default look.
  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "default");

  // Saved: the profile matches the preview.
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  await visitor.reload();
  await expect(visitor.locator("[data-preset]")).toHaveAttribute("data-preset", "smw");
  await expect(visitor.locator("header.site-header")).toHaveCSS("background-color", WHITE_HEADER);
  await visitor.close();

  // Leaving without saving changes nothing.
  await look.getByText("Default").click();
  await expect(preview).toHaveAttribute("data-preset", "default");
  await page.reload();
  await expect(look.getByRole("radio", { name: "Super Mario World" })).toBeChecked();
  await expect(preview).toHaveAttribute("data-preset", "smw");
});

test("an accent that fails contrast is refused, never adjusted; one that passes is saved", async ({ page, context }) => {
  const player = await createOnboardedUser("Accent Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const hex = look.getByLabel("Hex");
  const save = look.getByRole("button", { name: "Save look" });
  const preview = look.locator("[data-profile-preview] [data-preset]");
  const previewAvatar = preview.locator("[data-slot=avatar-fallback]");

  // Too pale on the default look's white cards: refused with the reason, Save waits, the preview keeps the look's own ink.
  await hex.fill("#7CE0C3");
  await expect(look.getByText(/#7CE0C3 is too faint on the Default look \(\d\.\d:1 against its cards; it needs 3:1\)/)).toBeVisible();
  await expect(hex).toHaveAttribute("aria-invalid", "true");
  await expect(save).toBeDisabled();
  await expect(previewAvatar).toHaveCSS("background-color", "rgb(24, 24, 27)");

  // Forest green passes: the preview takes it at once, text on it stays light.
  await hex.fill("#1F5C2E");
  await expect(look.getByText("against the Default cards")).toBeVisible();
  await expect(previewAvatar).toHaveCSS("background-color", "rgb(31, 92, 46)");
  await expect(previewAvatar).toHaveCSS("color", "rgb(255, 255, 255)");
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "default", accentColor: "#1F5C2E" });

  // The profile shows it (Edit profile is drawn on the accent).
  await page.goto(`/u/${player.ign}`);
  await expect(page.getByRole("link", { name: "Edit profile" })).toHaveCSS("background-color", "rgb(31, 92, 46)");

  // Switching to a look the saved accent fails on is refused the same way, until the accent changes.
  await page.goto("/settings/profile");
  await look.getByText("Stellar Blade").click();
  await expect(look.getByText(/#1F5C2E is too faint on the Stellar Blade look/)).toBeVisible();
  await expect(save).toBeDisabled();
  await look.getByRole("button", { name: "Use the look's own" }).click();
  await expect(hex).toHaveValue("");
  await save.click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const after = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(after.data?.theme).toEqual({ preset: "stellar" });
});

test("a background pattern shows in the preview, then behind the profile once saved", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Pattern Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const preview = look.locator("[data-profile-preview] [data-preset]");
  await expect(look.getByRole("group", { name: "Background" }).getByRole("radio", { name: "Look's own" })).toBeChecked();
  // The default look's own background is plain.
  await expect(preview).toHaveCSS("background-image", "none");

  await look.getByText("Grid", { exact: true }).click();
  await expect(look.getByRole("radio", { name: "Grid" })).toBeChecked();
  await expect(preview).toHaveCSS("background-image", /linear-gradient/);
  await expect(preview).toHaveCSS("background-size", "28px 28px, 28px 28px");

  // Not saved yet: the profile stays plain.
  const visitor = await browser.newPage();
  const profileBackground = visitor.locator("[data-preset]").locator("xpath=..");
  await visitor.goto(`/u/${player.ign}`);
  await expect(profileBackground).toHaveCSS("background-image", "none");

  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "default", background: "grid" });

  await visitor.reload();
  // Two faint lines in the preset's own pattern colour.
  await expect(profileBackground).toHaveCSS("background-image", /linear-gradient\(rgba\(24, 24, 27, 0\.06\)/);
  await expect(profileBackground).toHaveCSS("background-size", "28px 28px, 28px 28px");
  await visitor.close();
});

test("a display font changes the titles, in the preview and then on the profile; body text stays", async ({ page, context, browser }) => {
  const player = await createOnboardedUser("Font Player");
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const previewName = look.locator("[data-profile-preview] h1");
  const fonts = look.getByRole("group", { name: "Display font" });
  await expect(fonts.getByRole("radio", { name: "Look's own" })).toBeChecked();
  await expect(previewName).toHaveCSS("font-family", /Space Grotesk/);

  await fonts.getByText("Serif", { exact: true }).click();
  await expect(fonts.getByRole("radio", { name: "Serif" })).toBeChecked();
  await expect(previewName).toHaveCSS("font-family", /Cinzel/);
  await expect(previewName).toHaveCSS("text-transform", "uppercase");
  // Settings itself keeps its own titles.
  await expect(look.getByRole("heading", { name: "Look" })).not.toHaveCSS("font-family", /Cinzel/);

  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "default", font: "serif" });

  const visitor = await browser.newPage();
  await visitor.goto(`/u/${player.ign}`);
  const name = visitor.getByRole("heading", { level: 1, name: "Font Player" });
  await expect(name).toHaveCSS("font-family", /Cinzel/);
  await expect(visitor.getByRole("heading", { level: 2, name: "Showcase" })).toHaveCSS("font-family", /Cinzel/);
  // Body text keeps the default look's Inter.
  await expect(visitor.getByText(`@${player.ign}`, { exact: true })).toHaveCSS("font-family", /Inter/);
  await visitor.close();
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

test("a saved accent the look now refuses is explained in settings, with ways out", async ({ page, context }) => {
  const player = await createOnboardedUser("Mint Player");
  // Mint was fine on the old dark Default look; on the white one it's too faint.
  await admin.from("profiles").update({ theme: { preset: "default", accentColor: "#7CE0C3" } }).eq("id", player.id);
  await signInAs(context, player);

  // The profile quietly shows the look's own ink…
  await page.goto(`/u/${player.ign}`);
  await expect(page.getByRole("link", { name: "Edit profile" })).toHaveCSS("background-color", "rgb(24, 24, 27)");

  // …and settings says why, offering the looks it still works on.
  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  const note = look.getByRole("note", { name: "Your saved accent" });
  await expect(note).toContainText(/#7CE0C3 no longer shows: it's too faint on the Default look \(\d\.\d:1/);
  await expect(note.getByRole("button", { name: "Keep it on Default" })).toHaveCount(0);

  await note.getByRole("button", { name: "Keep it on Stellar Blade" }).click();
  await expect(note).toBeHidden();
  await expect(look.getByLabel("Hex")).toHaveValue("#7CE0C3");
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "stellar", accentColor: "#7CE0C3" });
  await expect(note).toBeHidden();
});

test("Save look clears a refused accent for the look's own", async ({ page, context }) => {
  const player = await createOnboardedUser("Clear Player");
  await admin.from("profiles").update({ theme: { preset: "default", accentColor: "#7CE0C3" } }).eq("id", player.id);
  await signInAs(context, player);

  await page.goto("/settings/profile");
  const look = page.getByRole("region", { name: "Look" });
  await expect(look.getByRole("note", { name: "Your saved accent" })).toBeVisible();
  await look.getByRole("button", { name: "Save look" }).click();
  await expect(look.locator("#look-status")).toContainText("Look saved.");
  const { data } = await admin.from("profiles").select("theme").eq("id", player.id).single();
  expect(data?.theme).toEqual({ preset: "default" });
  await expect(look.getByRole("note", { name: "Your saved accent" })).toBeHidden();
});
