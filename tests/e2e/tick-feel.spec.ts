import { expect, test } from "@playwright/test";

import { canUseLocalSupabase, createOnboardedUser, deleteTestUsers, signInAs, SKIP_REASON } from "./support/local-supabase";

/**
 * The tick feel (components/checklist/tick-fx.ts, Jan's option D, 2026-12-07):
 * a burst on every tick, a celebration when a set is finished, nothing that
 * moves for anyone who asks for less motion, and nothing at all for a tap that
 * doesn't tick (a visitor being asked to sign in).
 */

test.skip(!canUseLocalSupabase, SKIP_REASON);
test.afterAll(deleteTestUsers);

const PAGE = "/games/super-mario-world";
const coin = (n: number) => `Yoshi's Island 1: Dragon Coins ${n} of 5`;

test("ticking bursts, and the last Dragon Coin of a level celebrates the set", async ({ page, context }) => {
  const user = await createOnboardedUser("Feel Tester");
  await signInAs(context, user);
  await page.goto(PAGE);

  const pieces = page.locator("[data-tick-piece]");
  await page.getByRole("button", { name: coin(1) }).click();
  await expect(pieces.first()).toBeAttached();
  // The pieces clean themselves up.
  await expect(pieces).toHaveCount(0);

  for (const n of [2, 3, 4]) await page.getByRole("button", { name: coin(n) }).click();
  await expect(page.locator("[data-tick-cheer]")).toHaveCount(0);
  await page.getByRole("button", { name: coin(5) }).click();
  await expect(page.locator("[data-tick-cheer]")).toHaveText("All 5!");
  await expect(page.locator("[data-tick-cheer]")).toHaveCount(0);
  for (const n of [1, 2, 3, 4, 5]) await expect(page.getByRole("button", { name: coin(n) })).toHaveAttribute("aria-pressed", "true");
});

test("with reduced motion a tick still saves but nothing flies", async ({ page, context }) => {
  const user = await createOnboardedUser("Calm Tester");
  await signInAs(context, user);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGE);

  const button = page.getByRole("button", { name: coin(1) });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(150);
  await expect(page.locator("[data-tick-piece]")).toHaveCount(0);
});

test("a visitor's tap asks them to sign in and doesn't celebrate", async ({ page }) => {
  await page.goto(PAGE);
  await page.getByRole("button", { name: coin(1) }).click();
  await expect(page.getByText("Sign in to tick things off")).toBeVisible();
  await expect(page.locator("[data-tick-piece]")).toHaveCount(0);
});
