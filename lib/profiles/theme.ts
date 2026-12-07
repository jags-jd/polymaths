import { z } from "zod";

/**
 * A player's profile theme (`profiles.theme`, jsonb), phase 0.5 step 5 —
 * docs/decisions/2026-12-03-public-profiles-scope.md, "Profile themes".
 * Structured options only: every value maps to our own constants, never to
 * raw CSS. Client-safe (settings uses it too).
 *
 * The stored object may be empty, old, or written straight through the API,
 * so reading never fails: anything unknown falls back to the default.
 * Fields added later (accent, background, font, section order) slot in
 * beside `preset`; keys this version doesn't know are kept when saving.
 */

/** The six presets are the site's looks (names as in docs/design/profile.html). Stored: never rename one. */
export const PROFILE_PRESETS = ["default", "smw", "yoshi", "stellar", "souls", "square"] as const;
export type ProfilePreset = (typeof PROFILE_PRESETS)[number];

export const PROFILE_PRESET_NAMES: Record<ProfilePreset, string> = {
  default: "Default",
  smw: "Super Mario World",
  yoshi: "Yoshi's Crafted World",
  stellar: "Stellar Blade",
  souls: "Elden Ring",
  square: "FF7 Remake",
};

/** Presets on a light page; tier colours there need a disc behind them (see Showcase). */
export const LIGHT_PRESETS: ReadonlySet<ProfilePreset> = new Set(["smw", "yoshi"]);

export const DEFAULT_PRESET: ProfilePreset = "default";

/** Reading: tolerant. Each field falls back on its own, so one bad value doesn't reset the rest. */
export const profileThemeSchema = z.object({
  preset: z.enum(PROFILE_PRESETS).catch(DEFAULT_PRESET),
});

export type ProfileTheme = z.infer<typeof profileThemeSchema>;

/** The theme to show for whatever is stored. Never throws. */
export function parseProfileTheme(stored: unknown): ProfileTheme {
  const object = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? stored : {};
  return profileThemeSchema.parse(object);
}

/** Saving from settings: strict. Unknown values and unknown keys are refused, not fixed. */
export const profileLookInputSchema = z.strictObject({
  preset: z.enum(PROFILE_PRESETS),
});

export type ProfileLookInput = z.infer<typeof profileLookInputSchema>;

/**
 * The object to store: what was stored, with the new choice on top. Keys a
 * newer version wrote are kept (a stale tab must not wipe them).
 */
export function mergeProfileTheme(stored: unknown, choice: ProfileLookInput): { [key: string]: unknown } {
  const base = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? (stored as { [key: string]: unknown }) : {};
  return { ...base, ...choice };
}
