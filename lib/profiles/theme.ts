import { z } from "zod";

/**
 * A player's profile theme (`profiles.theme`, jsonb), phase 0.5 step 5 —
 * docs/decisions/2026-12-03-public-profiles-scope.md, "Profile themes".
 * Structured options only: every value maps to our own constants, never to
 * raw CSS. Client-safe (settings uses it too).
 *
 * The stored object may be empty, old, or written straight through the API,
 * so reading never fails: anything unknown falls back to the default.
 * Fields: `preset` (#25, #26) and `sectionOrder` (#31). Players could also
 * pick an accent, background and display font (#28–#30) until Jan took them
 * out on 2026-12-08 (docs/decisions/2026-12-08-simpler-profile-look.md):
 * stored values are ignored, never deleted. Keys this version doesn't know
 * are kept when saving.
 */

/**
 * The presets: `default`, `card` and `stickers` are the three paper looks
 * (Jan, 2026-12-17; docs/design/profile-default-options.html: B, A and C);
 * the rest are the site's game looks (docs/design/profile.html), now hidden.
 * Stored: never rename one.
 */
export const PROFILE_PRESETS = ["default", "card", "stickers", "smw", "yoshi", "stellar", "souls", "square"] as const;
export type ProfilePreset = (typeof PROFILE_PRESETS)[number];

export const PROFILE_PRESET_NAMES: Record<ProfilePreset, string> = {
  default: "Big type",
  card: "Player card",
  stickers: "Sticker sheet",
  smw: "Super Mario World",
  yoshi: "Yoshi's Crafted World",
  stellar: "Stellar Blade",
  souls: "Elden Ring",
  square: "FF7 Remake",
};

/** Presets on a light page; tier colours there need a disc behind them (see Showcase). */
export const LIGHT_PRESETS: ReadonlySet<ProfilePreset> = new Set(["default", "card", "stickers", "smw", "yoshi"]);

export const DEFAULT_PRESET = "default" satisfies ProfilePreset;

/**
 * The looks a player can pick: the three paper looks, Big type first as the
 * default (Jan, 2026-12-17; Yoshi hidden the same day). The others stay in the code
 * (and in PROFILE_PRESET_TOKENS) but are hidden: a profile saved with one
 * shows as the default. To bring one back, add it here.
 */
export const PICKABLE_PRESETS = ["default", "card", "stickers"] as const satisfies readonly ProfilePreset[];
export type PickablePreset = (typeof PICKABLE_PRESETS)[number];

export function isPickablePreset(preset: string): preset is PickablePreset {
  return (PICKABLE_PRESETS as readonly string[]).includes(preset);
}

/**
 * The profile's sections, in their default order (docs/spec.md, `sectionOrder`):
 * showcase, games. "About" (`bio`) was a section until Jan took it out on
 * 2026-12-17: the bio now sits under the name, and a stored `bio` is dropped
 * on read. Phase 0.6 adds Top 8 and activity here; saved orders then get them
 * at the end (`normalizeSectionOrder`).
 */
export const PROFILE_SECTIONS = ["showcase", "games"] as const;
export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

export const PROFILE_SECTION_NAMES: Record<ProfileSection, string> = {
  showcase: "Showcase",
  games: "Games",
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

/** Reading: tolerant. Each field falls back on its own, so one bad value doesn't reset the rest. */
export const profileThemeSchema = z.object({
  /** A hidden look, or anything unknown, shows as the default. */
  preset: z
    .string()
    .catch(DEFAULT_PRESET)
    .transform((p): PickablePreset => (isPickablePreset(p) ? p : DEFAULT_PRESET)),
  /** Always every section once: unknown dropped, duplicates removed, missing appended. */
  sectionOrder: z.array(z.unknown()).catch([]).transform(normalizeSectionOrder),
});

export type ProfileTheme = z.infer<typeof profileThemeSchema>;

/** The theme to show for whatever is stored. Never throws. */
export function parseProfileTheme(stored: unknown): ProfileTheme {
  const object = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? stored : {};
  return profileThemeSchema.parse(object);
}

/** Saving from settings: strict. Unknown values and unknown keys are refused, not fixed. Only a pickable look. */
export const profileLookInputSchema = z.strictObject({
  preset: z.enum(PICKABLE_PRESETS),
  /** Known sections only; duplicates removed and missing ones appended. */
  sectionOrder: z.array(z.enum(PROFILE_SECTIONS)).max(20).transform(normalizeSectionOrder).optional(),
});

export type ProfileLookInput = z.input<typeof profileLookInputSchema>;

/** The look settings saves as a whole; anything else in the stored object is kept. */
const LOOK_KEYS = ["preset", "sectionOrder"] as const;

/**
 * The object to store: what was stored, with the new look in place of the
 * old. Other keys are kept: ones a newer version wrote (a stale tab must not
 * wipe them) and the accent, background and font players could pick until
 * 2026-12-08 (ignored now, kept in case they come back). The default section
 * order isn't stored.
 */
export function mergeProfileTheme(stored: unknown, choice: z.output<typeof profileLookInputSchema>): { [key: string]: unknown } {
  const base = typeof stored === "object" && stored !== null && !Array.isArray(stored) ? { ...(stored as { [key: string]: unknown }) } : {};
  for (const key of LOOK_KEYS) delete base[key];
  return {
    ...base,
    preset: choice.preset,
    ...(choice.sectionOrder && !isDefaultOrder(choice.sectionOrder) ? { sectionOrder: choice.sectionOrder } : {}),
  };
}
