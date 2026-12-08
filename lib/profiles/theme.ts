import { z } from "zod";

import { contrastRatio, PROFILE_PRESET_TOKENS } from "@/lib/themes/tokens";

/**
 * A player's profile theme (`profiles.theme`, jsonb), phase 0.5 step 5 —
 * docs/decisions/2026-12-03-public-profiles-scope.md, "Profile themes".
 * Structured options only: every value maps to our own constants, never to
 * raw CSS. Client-safe (settings uses it too).
 *
 * The stored object may be empty, old, or written straight through the API,
 * so reading never fails: anything unknown falls back to the default.
 * Fields: `preset` (#25, #26), `accentColor` (#28), `background` (#29),
 * `font` (#30), `sectionOrder` (#31). Later fields slot in beside them; keys this version doesn't know are kept
 * when saving.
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
export const LIGHT_PRESETS: ReadonlySet<ProfilePreset> = new Set(["default", "smw", "yoshi"]);

export const DEFAULT_PRESET: ProfilePreset = "default";

/** Background patterns (#29; docs/design/profile.html). "preset" = the preset's own (dots for SMW, plain for the rest). */
export const PROFILE_BACKGROUNDS = ["preset", "plain", "dots", "grid", "stripes", "stars"] as const;
export type ProfileBackground = (typeof PROFILE_BACKGROUNDS)[number];

export const PROFILE_BACKGROUND_NAMES: Record<ProfileBackground, string> = {
  preset: "Look's own",
  plain: "Plain",
  dots: "Dots",
  grid: "Grid",
  stripes: "Stripes",
  stars: "Stars",
};

/**
 * Display fonts for titles (#30; docs/design/profile.html, `[data-font]`).
 * Body text stays the preset's. "preset" = the preset's own.
 */
export const PROFILE_FONTS = ["preset", "rounded", "grotesk", "serif", "tech", "pixel"] as const;
export type ProfileFont = (typeof PROFILE_FONTS)[number];

export const PROFILE_FONT_NAMES: Record<ProfileFont, string> = {
  preset: "Look's own",
  rounded: "Rounded",
  grotesk: "Grotesk",
  serif: "Serif",
  tech: "Tech",
  pixel: "Pixel",
};

/**
 * The profile's sections, in their default order (docs/spec.md, `sectionOrder`;
 * docs/design/profile.html): showcase, games, about. Phase 0.6 adds Top 8 and
 * activity here; saved orders then get them at the end (`normalizeSectionOrder`).
 */
export const PROFILE_SECTIONS = ["showcase", "games", "bio"] as const;
export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

export const PROFILE_SECTION_NAMES: Record<ProfileSection, string> = {
  showcase: "Showcase",
  games: "Games",
  bio: "About",
};

/**
 * A usable order from anything: known sections only, each once, then any
 * missing ones in the default order. Never throws.
 */
export function normalizeSectionOrder(value: unknown): ProfileSection[] {
  const known = new Set<string>(PROFILE_SECTIONS);
  const order: ProfileSection[] = [];
  if (Array.isArray(value)) {
    for (const item of value) if (typeof item === "string" && known.has(item) && !order.includes(item as ProfileSection)) order.push(item as ProfileSection);
  }
  for (const section of PROFILE_SECTIONS) if (!order.includes(section)) order.push(section);
  return order;
}

const isDefaultOrder = (order: readonly ProfileSection[]) => order.join() === PROFILE_SECTIONS.join();

/** An accent colour: `#RRGGBB`, stored in capitals. */
export const accentColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #7CE0C3.")
  .transform((hex) => hex.toUpperCase());

/**
 * The accent colours shapes, never text, on a profile (avatar, Edit button,
 * ornament, focus rings, hover borders), so it needs WCAG's 3:1 for non-text
 * against the preset's cards (docs/design/profile.html's switcher). Text on
 * it is black or white, whichever reads better (`onAccentFor`).
 */
export const ACCENT_MIN_CONTRAST = 3;

/** The accent's contrast against the preset's cards. */
export function accentContrast(preset: ProfilePreset, hex: string): number {
  return contrastRatio(hex, PROFILE_PRESET_TOKENS[preset].surface!);
}

/**
 * Why this accent is refused on this preset, or null if it's fine. A failing
 * accent is refused, never adjusted (scope decision, 2026-12-03).
 */
export function accentProblem(preset: ProfilePreset, hex: string): string | null {
  const ratio = accentContrast(preset, hex);
  if (ratio >= ACCENT_MIN_CONTRAST) return null;
  // Rounded down, so a refused colour never reads as "3.0:1".
  const shown = (Math.floor(ratio * 10) / 10).toFixed(1);
  return `${hex.toUpperCase()} is too faint on the ${PROFILE_PRESET_NAMES[preset]} look (${shown}:1 against its cards; it needs ${ACCENT_MIN_CONTRAST}:1). Pick a stronger colour, or use the look's own.`;
}

/** Black or white, whichever reads better on the accent (one of them always passes 4.5:1). */
export function onAccentFor(hex: string): string {
  return contrastRatio(hex, "#000000") >= contrastRatio(hex, "#FFFFFF") ? "#000000" : "#FFFFFF";
}

/** Reading: tolerant. Each field falls back on its own, so one bad value doesn't reset the rest. */
export const profileThemeSchema = z.object({
  preset: z.enum(PROFILE_PRESETS).catch(DEFAULT_PRESET),
  /** No accent: the preset's own. */
  accentColor: accentColorSchema.optional().catch(undefined),
  /** Unknown or missing: the preset's own. */
  background: z.enum(PROFILE_BACKGROUNDS).catch("preset"),
  /** Unknown or missing: the preset's own. */
  font: z.enum(PROFILE_FONTS).catch("preset"),
  /** Always every section once: unknown dropped, duplicates removed, missing appended. */
  sectionOrder: z.array(z.unknown()).catch([]).transform(normalizeSectionOrder),
});

export type ProfileTheme = z.infer<typeof profileThemeSchema>;

/** The theme to show for whatever is stored. Never throws. An accent that fails its preset is dropped. */
export function parseProfileTheme(stored: unknown): ProfileTheme {
  const object = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? stored : {};
  const theme = profileThemeSchema.parse(object);
  if (theme.accentColor === undefined || accentProblem(theme.preset, theme.accentColor) === null) return theme;
  return { preset: theme.preset, background: theme.background, font: theme.font, sectionOrder: theme.sectionOrder };
}

/**
 * A saved accent the saved look refuses (it reads as the look's own, see
 * parseProfileTheme), or null. Happens when a look changes under a player:
 * the Default look turned white on 2026-12-08, so pale accents chosen on the
 * old dark one stopped showing. Settings says so instead of staying silent.
 */
export function refusedAccent(stored: unknown): string | null {
  const object = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? stored : {};
  const theme = profileThemeSchema.parse(object);
  return theme.accentColor !== undefined && accentProblem(theme.preset, theme.accentColor) !== null ? theme.accentColor : null;
}

/**
 * Saving from settings: strict. Unknown values and unknown keys are refused,
 * not fixed, and so is an accent that fails the chosen preset (the server
 * checks again whatever the form did). `accentColor` null or absent: the
 * preset's own.
 */
export const profileLookInputSchema = z
  .strictObject({
    preset: z.enum(PROFILE_PRESETS),
    accentColor: accentColorSchema.nullable().optional(),
    background: z.enum(PROFILE_BACKGROUNDS).optional(),
    font: z.enum(PROFILE_FONTS).optional(),
    /** Known sections only; duplicates removed and missing ones appended. */
    sectionOrder: z.array(z.enum(PROFILE_SECTIONS)).max(20).transform(normalizeSectionOrder).optional(),
  })
  .superRefine((look, ctx) => {
    const problem = look.accentColor ? accentProblem(look.preset, look.accentColor) : null;
    if (problem) ctx.addIssue({ code: "custom", path: ["accentColor"], message: problem });
  });

export type ProfileLookInput = z.input<typeof profileLookInputSchema>;

/** The look settings saves as a whole; anything else in the stored object is kept. */
const LOOK_KEYS = ["preset", "accentColor", "background", "font", "sectionOrder"] as const;

/**
 * The object to store: what was stored, with the new look in place of the
 * old. Keys a newer version wrote are kept (a stale tab must not wipe them);
 * a cleared accent, the preset's own background and font, and the default
 * section order aren't stored.
 */
export function mergeProfileTheme(stored: unknown, choice: z.output<typeof profileLookInputSchema>): { [key: string]: unknown } {
  const base = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? { ...(stored as { [key: string]: unknown }) } : {};
  for (const key of LOOK_KEYS) delete base[key];
  return {
    ...base,
    preset: choice.preset,
    ...(choice.accentColor ? { accentColor: choice.accentColor } : {}),
    ...(choice.background && choice.background !== "preset" ? { background: choice.background } : {}),
    ...(choice.font && choice.font !== "preset" ? { font: choice.font } : {}),
    ...(choice.sectionOrder && !isDefaultOrder(choice.sectionOrder) ? { sectionOrder: choice.sectionOrder } : {}),
  };
}

/** The tokens' accent override for a theme, if it has an accent. */
export function themeAccent(theme: Pick<ProfileTheme, "accentColor">): { color: string; onAccent: string } | undefined {
  return theme.accentColor ? { color: theme.accentColor, onAccent: onAccentFor(theme.accentColor) } : undefined;
}
