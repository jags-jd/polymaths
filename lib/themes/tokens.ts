import type { AchievementTier, Game, SkinName, ThemeName } from "@/lib/games/schema";
import type { ProfileBackground, ProfileFont, ProfilePreset } from "@/lib/profiles/theme";

/**
 * Theme tokens — see docs/themes.md. Components only use these CSS variables
 * (`bg-(--surface)`, `text-(--text)`), never raw hex. A game page applies its
 * theme with <ThemeStyle>, which sets them on :root while the page is shown.
 */

export const TOKEN_NAMES = [
  "bg",
  "surface",
  "surface-2",
  "border",
  "text",
  "muted",
  "accent",
  "on-accent",
  "done-bg",
  "done-border",
  "header-bg",
  "header-text",
  "header-stripe",
  "radius-card",
  "radius-control",
  /** Tick boxes. Separate from radius-control, which is a pill (999px) in some themes. */
  "radius-box",
  /** Entry names in rows and tiles. */
  "name-weight",
  "font-body",
  "font-display",
  "display-case",
  "shadow-card",
] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];
export type ThemeTokens = Record<TokenName, string>;

// Font variables come from next/font in app/layout.tsx (Rajdhani for square
// since FF7 Remake Intergrade, 600 and 700 only).
const SANS = "system-ui, sans-serif";

/**
 * The site's dark look before 2026-12-08: still the base of the Stellar Blade
 * profile preset (players have chosen it), no longer a game theme.
 */
const DARK_DEFAULT: ThemeTokens = {
    bg: "#0F1117",
    surface: "#181B24",
    "surface-2": "#20242F",
    border: "#2A2F3D",
    text: "#ECEEF4",
    muted: "#A3A9B8",
    accent: "#7CE0C3",
    "on-accent": "#0F1117",
    "done-bg": "#16302A",
    "done-border": "#7CE0C3",
    "header-bg": "#0F1117",
    "header-text": "#ECEEF4",
    "header-stripe": "#2A2F3D",
    "radius-card": "16px",
    "radius-control": "999px",
    "radius-box": "5px",
    "name-weight": "600",
    "font-body": `var(--font-inter, ${SANS})`,
    "font-display": `var(--font-space-grotesk, ${SANS})`,
    "display-case": "none",
    "shadow-card": "none",
  };

export const THEMES: Record<ThemeName, ThemeTokens> = {
  // Clean white (Jan, 2026-12-08): every game without a look of its own, and
  // every new game unless Jan asks for one. One accent for all: ink.
  default: {
    bg: "#FFFFFF",
    surface: "#FFFFFF",
    "surface-2": "#F5F5F4",
    border: "#E7E5E2",
    text: "#18181B",
    muted: "#5F5F66",
    accent: "#18181B",
    "on-accent": "#FFFFFF",
    "done-bg": "#F5F5F4",
    "done-border": "#18181B",
    "header-bg": "#FFFFFF",
    "header-text": "#18181B",
    "header-stripe": "#E7E5E2",
    "radius-card": "14px",
    "radius-control": "10px",
    "radius-box": "5px",
    "name-weight": "600",
    "font-body": `var(--font-inter, ${SANS})`,
    "font-display": `var(--font-space-grotesk, ${SANS})`,
    "display-case": "none",
    "shadow-card": "0 1px 2px rgb(0 0 0 / 0.04)",
  },
  nintendo: {
    bg: "#F4F4F6",
    surface: "#FFFFFF",
    "surface-2": "#F4F4F6",
    border: "#E3E4E8",
    text: "#1F2329",
    muted: "#5F6470",
    accent: "#E60012",
    "on-accent": "#FFFFFF",
    "done-bg": "#FDECEE",
    "done-border": "#E60012",
    "header-bg": "#E60012",
    "header-text": "#FFFFFF",
    "header-stripe": "#E60012",
    "radius-card": "22px",
    "radius-control": "999px",
    "radius-box": "7px",
    "name-weight": "700",
    "font-body": `var(--font-nunito, ${SANS})`,
    "font-display": `var(--font-nunito, ${SANS})`,
    "display-case": "none",
    "shadow-card": "0 2px 0 #E3E4E8",
  },
  souls: {
    bg: "#0B0A08",
    surface: "#15130F",
    "surface-2": "#1D1A15",
    border: "#3A3326",
    text: "#E8E1CF",
    muted: "#A99F89",
    accent: "#C9A25A",
    "on-accent": "#0B0A08",
    "done-bg": "#221D13",
    "done-border": "#C9A25A",
    "header-bg": "#0B0A08",
    "header-text": "#E8E1CF",
    "header-stripe": "#3A3326",
    "radius-card": "3px",
    "radius-control": "2px",
    "radius-box": "2px",
    "name-weight": "500",
    "font-body": "var(--font-eb-garamond, Georgia, serif)",
    "font-display": "var(--font-cinzel, Georgia, serif)",
    "display-case": "uppercase",
    "shadow-card": "none",
  },
  square: {
    bg: "#0B0F13",
    surface: "#121A22",
    "surface-2": "#18222C",
    border: "#253242",
    text: "#E6EEF5",
    muted: "#93A4B5",
    accent: "#4FE0B0",
    "on-accent": "#06120E",
    "done-bg": "#0F2A22",
    "done-border": "#4FE0B0",
    "header-bg": "#0B0F13",
    "header-text": "#E6EEF5",
    "header-stripe": "#4FE0B0",
    "radius-card": "8px",
    "radius-control": "6px",
    "radius-box": "3px",
    "name-weight": "600",
    "font-body": `var(--font-inter, ${SANS})`,
    "font-display": `var(--font-rajdhani, ${SANS})`,
    "display-case": "uppercase",
    "shadow-card": "none",
  },
};

/**
 * Extra tokens a custom skin needs on top of its theme, plus any theme tokens
 * it overrides. Prefixed per skin so they can't collide.
 */
export const SKIN_TOKENS: Record<SkinName, Record<string, string>> = {
  "smw-save-file": {
    "header-bg": "#D3202A",
    "header-stripe": "#1E4FBF",
    bg: "#FFF1BF",
    text: "#1B1F4A",
    "smw-page": "#FFF1BF",
    "smw-dots": "rgba(232, 170, 40, 0.18)",
    "smw-frame": "#F8C030",
    "smw-brown": "#6B4700",
    "smw-inner": "#FFFBEA",
    "smw-row-a": "#FBE3F0",
    "smw-row-b": "#FAD27A",
    "smw-ink": "#1B1F4A",
    "smw-blue": "#1E4FBF",
    "smw-red": "#C8221C",
    "smw-bar": "#E0302A",
    "smw-rule": "#E2C98A",
    "smw-off": "#8C7A4A",
    "smw-star": "#FFD21A",
    "font-pixel": "var(--font-press-start, monospace)",
    // Press Start 2P for titles and numbers, Pixelify Sans for everything else
    // (Jan, 2026-12-02). Locked by tests/unit/lib/themes/smw-fonts.test.ts.
    "font-body": `var(--font-pixelify, var(--font-nunito, ${SANS}))`,
  },
};

/**
 * A game's fill-up box on public profiles (docs/design/profile.html, "Games"):
 * `fill` rises from the bottom with progress over the `empty` background.
 * The title and numbers are white with a shadow, so both stay dark enough
 * for it. `font` and `uppercase` give the title the game's lettering where
 * the mockup does (Elden Ring; FF7 Remake by the same rule).
 */
export type ProfileBox = { fill: string; empty: string; font?: string; uppercase?: boolean };

export const PROFILE_BOXES: Record<string, ProfileBox> = {
  "super-mario-world": { fill: "#D3202A", empty: "#2A0E10" },
  "elden-ring": { fill: "#A8843F", empty: "#15130F", font: "var(--font-cinzel, Georgia, serif)", uppercase: true },
  "stellar-blade": { fill: "#C4554C", empty: "#1A1519" },
  "yoshis-crafted-world": { fill: "#1F7F2D", empty: "#0F2312" },
  // Not in the mockup: mako green on the `square` theme's background.
  "final-fantasy-vii-remake-intergrade": { fill: "#1E8A6A", empty: "#0B0F13", font: `var(--font-rajdhani, ${SANS})`, uppercase: true },
  // Not in the mockup: Donkey Kong's fur brown (banana yellow can't hold white text).
  "donkey-kong-bananza": { fill: "#9A5418", empty: "#1C1209" },
};

/**
 * Per-game overrides on top of the theme and accent, for games whose mockup
 * changes more than the accent (docs/themes.md, "Per-game accents").
 */
export const GAME_TOKENS: Record<string, Record<string, string>> = {
  // Stellar Blade, FF7 Remake and Donkey Kong Bananza use the clean white
  // default since 2026-12-08 (Jan); Stellar Blade's coral palette lives on in
  // its profile preset (STELLAR_PALETTE).
  "yoshis-crafted-world": {
    bg: "#F2F6EC",
    "surface-2": "#F2F6EC",
    border: "#DCE6D2",
    text: "#1C2619",
    muted: "#4D5A47",
    "done-bg": "#EEF7E9",
    "done-border": "#1F7F2D",
    "header-stripe": "#E5202E",
  },
};

/**
 * Profile presets (phase 0.5 step 5; docs/design/profile.html, `[data-preset]`):
 * a player's profile in one of the site's looks. Each is the theme's tokens
 * plus the profile-only ones below, applied to the whole document like a game
 * page (so the site header follows). The profile page also sets
 * `data-preset`, for the few touches that are more than a token (SMW's chunky
 * borders). Values are our own constants; a player only picks a name.
 */
export const PROFILE_TOKEN_NAMES = [
  /** The hero's band behind the avatar. */
  "band",
  /** Section panels: head background, title colour, rule under the head, border width. */
  "panel-head-bg",
  "panel-head-text",
  "panel-head-rule",
  "panel-border",
  "title-shadow",
  /** Display font scale and weight (Press Start 2P is wide and has one weight). */
  "display-size",
  "display-weight",
  /** Big numbers (totals, game box percentages). */
  "font-number",
  "avatar-radius",
  /** Avatar initials size, as a share of the usual (Press Start 2P is wide). */
  "initials-scale",
  /** The page background pattern (none, or a CSS gradient of our own), its tile size and offset. */
  "pattern-image",
  "pattern-size",
  "pattern-position",
  /** The colour every pattern is drawn in: the preset's own, faint (docs/design/profile.html, `--pattern`). */
  "pattern-color",
  /** The three totals under the header. */
  "total-bg",
  "total-text",
  /** The line under the hero's band (a border shorthand). */
  "band-rule",
  /** Body text size on the profile (Elden Ring's Garamond reads larger). */
  "body-size",
] as const;

const SMW_BROWN = "#6B4700";
const PRESS_START = "var(--font-press-start, monospace)";

const DEFAULT_PROFILE_TOKENS: Record<(typeof PROFILE_TOKEN_NAMES)[number], string> = {
  band: "linear-gradient(135deg, #F5F5F4, #E7E5E2)",
  "panel-head-bg": "transparent",
  "panel-head-text": "var(--text)",
  "panel-head-rule": "transparent",
  "panel-border": "1px",
  "title-shadow": "none",
  "display-size": "1",
  "display-weight": "700",
  "font-number": "var(--font-display)",
  "avatar-radius": "9999px",
  "initials-scale": "1",
  "pattern-image": "none",
  "pattern-size": "auto",
  "pattern-position": "0 0",
  "pattern-color": "rgba(24, 24, 27, 0.06)",
  "total-bg": "var(--surface-2)",
  "total-text": "var(--muted)",
  "band-rule": "var(--panel-border) solid var(--border)",
  "body-size": "16px",
};

/** FF7 Remake's grid lines, in its mako green (the profile band). */
const MAKO_GRID = (alpha: number, size: number) =>
  `linear-gradient(rgba(79, 224, 176, ${alpha}) 1px, transparent 1px) 0 0 / ${size}px ${size}px, linear-gradient(90deg, rgba(79, 224, 176, ${alpha}) 1px, transparent 1px) 0 0 / ${size}px ${size}px`;

/** Coral on plum-black (Jan, 2026-12-02): the Stellar Blade profile preset. */
const STELLAR_PALETTE: Record<string, string> = {
  bg: "#110D12",
  surface: "#1A1519",
  "surface-2": "#231C22",
  border: "#3A2E36",
  text: "#F3ECEF",
  muted: "#B6A8B0",
  accent: "#FF8A80",
  "on-accent": "#1A0F10",
  "done-bg": "#2E1A1C",
  "done-border": "#FF8A80",
  "header-bg": "#110D12",
  "header-text": "#F3ECEF",
  "header-stripe": "#3A2E36",
};

/** Keys in GAME_TOKENS that only a checklist uses. */
const CHECKLIST_ONLY = new Set(["placeholder-tint", "ring-ornament"]);

/** A game's own overrides without the keys only its checklist uses. */
function gamePalette(slug: string): Record<string, string> {
  return Object.fromEntries(Object.entries(GAME_TOKENS[slug] ?? {}).filter(([key]) => !CHECKLIST_ONLY.has(key)));
}

export const PROFILE_PRESET_TOKENS: Record<ProfilePreset, Record<string, string>> = {
  default: { ...THEMES.default, ...DEFAULT_PROFILE_TOKENS },
  smw: {
    // The save file's look (docs/design/profile.html, [data-preset="smw"]),
    // with SMW's fixed fonts: Press Start 2P for titles and numbers, Pixelify
    // Sans for the rest (Jan, 2026-12-02).
    ...THEMES.nintendo,
    ...DEFAULT_PROFILE_TOKENS,
    bg: "#FFF1BF",
    surface: "#FFFBEA",
    "surface-2": "#FBE3F0",
    border: SMW_BROWN,
    text: "#1B1F4A",
    muted: "#5C4A1C",
    accent: "#C8221C",
    "on-accent": "#FFFFFF",
    "header-bg": "#D3202A",
    "header-text": "#FFFFFF",
    "header-stripe": "#1E4FBF",
    "radius-card": "16px",
    "radius-control": "10px",
    "shadow-card": `0 4px 0 ${SMW_BROWN}`,
    "font-body": SKIN_TOKENS["smw-save-file"]["font-body"]!,
    "font-display": PRESS_START,
    "font-pixel": PRESS_START,
    "font-number": PRESS_START,
    "display-size": "0.62",
    "display-weight": "400",
    band: "repeating-linear-gradient(90deg, #FAD27A 0 24px, #FBE3F0 24px 48px)",
    "panel-head-bg": "#F8C030",
    "panel-head-text": "#1B1F4A",
    "panel-head-rule": SMW_BROWN,
    "panel-border": "3px",
    "title-shadow": "2px 2px 0 #FFFFFF",
    "avatar-radius": "16px",
    "initials-scale": "0.7",
    // The preset's own background: the save file's dots.
    "pattern-color": "rgba(232, 170, 40, 0.22)",
    "pattern-image": "radial-gradient(var(--pattern-color) 1.6px, transparent 1.8px)",
    "pattern-size": "14px 14px",
    "total-bg": "#FAD27A",
    "total-text": "#1B1F4A",
  },
  yoshi: {
    // Felt greens on white, Yoshi's red stripe ([data-preset="yoshi"]).
    ...THEMES.nintendo,
    ...DEFAULT_PROFILE_TOKENS,
    ...gamePalette("yoshis-crafted-world"),
    surface: "#FFFFFF",
    "surface-2": "#EEF7E9",
    accent: "#1F7F2D",
    "on-accent": "#FFFFFF",
    "header-bg": "#1F7F2D",
    "header-text": "#FFFFFF",
    "radius-card": "24px",
    "shadow-card": "0 2px 0 #DCE6D2",
    "display-size": "1.05",
    "display-weight": "900",
    band: "radial-gradient(circle at 20% 30%, rgba(255, 255, 255, 0.25) 0 7px, transparent 8px), radial-gradient(circle at 70% 60%, rgba(255, 255, 255, 0.2) 0 10px, transparent 11px), radial-gradient(circle at 45% 80%, rgba(255, 255, 255, 0.18) 0 5px, transparent 6px), #2E9A3C",
    "band-rule": "6px solid #E5202E",
    "pattern-color": "rgba(31, 127, 45, 0.08)",
  },
  stellar: {
    // Coral on plum-black, as on the Stellar Blade checklist.
    ...DARK_DEFAULT,
    ...DEFAULT_PROFILE_TOKENS,
    ...STELLAR_PALETTE,
    band: "linear-gradient(120deg, #3A1A22, #1A1519 65%)",
    "pattern-color": "rgba(255, 138, 128, 0.06)",
  },
  souls: {
    // Gold leaf on black: Cinzel titles, Garamond text a size up, an ornament under the name.
    ...THEMES.souls,
    ...DEFAULT_PROFILE_TOKENS,
    "display-size": "0.92",
    "avatar-radius": "3px",
    band: "radial-gradient(ellipse at 50% 120%, #4A3A1E, #15130F 70%)",
    "body-size": "17px",
    "pattern-color": "rgba(201, 162, 90, 0.06)",
  },
  square: {
    // Mako green on blue-black, a grid in the band.
    ...THEMES.square,
    ...DEFAULT_PROFILE_TOKENS,
    "display-size": "1.1",
    "avatar-radius": "8px",
    band: `${MAKO_GRID(0.12, 22)}, linear-gradient(135deg, #0F2A26, #121A22 70%)`,
    "pattern-color": "rgba(79, 224, 176, 0.07)",
  },
};

/**
 * Background patterns a player can pick (#29; docs/design/profile.html,
 * `[data-bg]`). CSS gradients only, no images, always in the preset's
 * `--pattern-color`, so every pattern suits every preset. "preset" (the
 * preset's own: dots for SMW, plain for the rest) isn't here: it's the
 * preset's own tokens.
 */
export const PROFILE_PATTERNS: Record<Exclude<ProfileBackground, "preset">, { image: string; size: string; position: string }> = {
  plain: { image: "none", size: "auto", position: "0 0" },
  dots: { image: "radial-gradient(var(--pattern-color) 1.6px, transparent 1.8px)", size: "14px 14px", position: "0 0" },
  grid: {
    image: "linear-gradient(var(--pattern-color) 1px, transparent 1px), linear-gradient(90deg, var(--pattern-color) 1px, transparent 1px)",
    size: "28px 28px",
    position: "0 0",
  },
  stripes: { image: "repeating-linear-gradient(135deg, var(--pattern-color) 0 10px, transparent 10px 22px)", size: "auto", position: "0 0" },
  stars: {
    image: "radial-gradient(var(--pattern-color) 1.2px, transparent 1.5px), radial-gradient(var(--pattern-color) 2px, transparent 2.4px)",
    size: "37px 41px, 83px 71px",
    position: "0 0, 19px 23px",
  },
};

/**
 * Display fonts a player can pick for titles (#30; docs/design/profile.html,
 * `[data-font]`): the font with the mockup's size, weight and case for it.
 * Body text stays the preset's. Press Start 2P is wide and has one weight:
 * small (0.62×) and 400, never faked bold. Every font is loaded by
 * app/layout.tsx with `preload: false`, so a page downloads only what it shows.
 */
export const PROFILE_DISPLAY_FONTS: Record<Exclude<ProfileFont, "preset">, Record<string, string>> = {
  rounded: { "font-display": `var(--font-nunito, ${SANS})`, "display-weight": "900", "display-size": "1.05", "display-case": "none", "title-shadow": "none" },
  grotesk: { "font-display": `var(--font-space-grotesk, ${SANS})`, "display-weight": "700", "display-size": "1", "display-case": "none", "title-shadow": "none" },
  serif: { "font-display": "var(--font-cinzel, Georgia, serif)", "display-weight": "700", "display-size": "0.92", "display-case": "uppercase", "title-shadow": "none" },
  tech: { "font-display": `var(--font-rajdhani, ${SANS})`, "display-weight": "700", "display-size": "1.1", "display-case": "uppercase", "title-shadow": "none" },
  // Keeps the preset's title shadow (as the mockup does); avatar initials shrink as on SMW.
  pixel: { "font-display": PRESS_START, "display-weight": "400", "display-size": "0.62", "display-case": "none", "initials-scale": "0.7" },
};

/**
 * The tokens for a profile look: the preset's, with the player's accent (#28),
 * background pattern (#29) and display font (#30) if they chose them. The accent must already
 * have passed `accentProblem` (`lib/profiles/theme.ts`); `onAccent` is the
 * text colour on it.
 */
export function profileTokens(
  preset: ProfilePreset,
  {
    accent,
    background = "preset",
    font = "preset",
  }: { accent?: { color: string; onAccent: string }; background?: ProfileBackground; font?: ProfileFont } = {},
): Record<string, string> {
  const tokens = { ...PROFILE_PRESET_TOKENS[preset] };
  if (accent) Object.assign(tokens, { accent: accent.color, "on-accent": accent.onAccent });
  if (background !== "preset") {
    const pattern = PROFILE_PATTERNS[background];
    Object.assign(tokens, { "pattern-image": pattern.image, "pattern-size": pattern.size, "pattern-position": pattern.position });
  }
  if (font !== "preset") {
    // Numbers aren't titles: they keep the preset's own font.
    if (tokens["font-number"] === "var(--font-display)") tokens["font-number"] = tokens["font-display"]!;
    Object.assign(tokens, PROFILE_DISPLAY_FONTS[font]);
  }
  return tokens;
}

/** The crown on a game box at 100%. */
export const PROFILE_CROWN = "#F0C75E";

/** Fallback for a game without an entry: its header colour on the default background. */
export function profileBox(game: Pick<Game, "slug" | "theme" | "accent" | "skin">): ProfileBox {
  return PROFILE_BOXES[game.slug] ?? { fill: gameTokens(game).accent, empty: DARK_DEFAULT.bg };
}

/**
 * Achievement tiers (docs/design/profile-options.html, `--bronze` … `--plat`).
 * Used for the tier word, trophy frames and badges, on the profile's
 * `surface-2` and on every game's featured card; `TIER_INK` is the text on a
 * tier pill. Contrast-tested.
 */
export const TIER_COLORS: Record<AchievementTier, string> = {
  bronze: "#D29A62",
  silver: "#C3CCD6",
  gold: "#F0C75E",
  platinum: "#9FE3F0",
};
export const TIER_INK = "#17130A";

/**
 * Showcase shelf cards, "tier plates" (Jan, 2026-12-08; docs/design/showcase-options.html,
 * shelf 1): every bronze looks like every other bronze, whatever the profile's
 * look. `bg` is the card, `edge` its border (stronger on hover), `word` the tier
 * word. Text on them is `TIER_CARD_TEXT` / `TIER_CARD_MUTED`. Contrast-tested.
 */
export const TIER_CARDS: Record<AchievementTier, { bg: string; edge: string; word: string }> = {
  bronze: { bg: "#F6E7D8", edge: "#B9783F", word: "#6E3F17" },
  silver: { bg: "#EEF1F5", edge: "#8E9AA8", word: "#46505C" },
  gold: { bg: "#FBF0CF", edge: "#D3A21F", word: "#6B4E00" },
  platinum: { bg: "#E1F6FA", edge: "#3FB7CC", word: "#11596A" },
};
export const TIER_CARD_TEXT = "#1D1D1B";
export const TIER_CARD_MUTED = "#55554F";

/**
 * A featured achievement card in its game's look (Jan, 2026-12-03: "Elden Ring
 * gold and Cinzel, Super Mario World red and pixel font"). The background runs
 * from the game's box colour (`mid`) into its dark (`deep`); text is white.
 * `pixel` titles use Press Start 2P, which must stay small (CLAUDE.md gotchas).
 */
export type ProfileHero = { mid: string; deep: string; border: string; font: string; uppercase: boolean; pixel: boolean };

export function profileHero(game: Pick<Game, "slug" | "theme" | "accent" | "skin">): ProfileHero {
  const box = profileBox(game);
  const tokens = gameTokens(game);
  const pixel = tokens["font-pixel"];
  return {
    mid: mixHex(box.fill, box.empty, 0.45),
    deep: box.empty,
    border: mixHex(box.fill, "#000000", 0.55),
    font: pixel ?? tokens["font-display"]!,
    uppercase: tokens["display-case"] === "uppercase",
    pixel: pixel !== undefined,
  };
}

/** `a` mixed into `b` (weight of `a`, 0–1), in sRGB like `color-mix(in srgb, …)`. */
export function mixHex(a: string, b: string, weight: number): string {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const channel = (shift: number) => Math.round(((pa >> shift) & 255) * weight + ((pb >> shift) & 255) * (1 - weight));
  return `#${[16, 8, 0].map((s) => channel(s).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** The tokens for a game: theme, then the game's accent, its own overrides, then its skin. */
/**
 * The word that flashes in a row or tile when it's ticked, for games that have
 * one (shared layouts only; docs/themes.md, "Tick feedback"). Display font,
 * accent colour, motion-safe. Games without one get the pop alone.
 */
export const TICK_WORDS: Record<string, string> = {
  "elden-ring": "Felled",
};

export function gameTokens(game: Pick<Game, "theme" | "accent" | "skin"> & { slug?: string }): Record<string, string> {
  const tokens: Record<string, string> = { ...THEMES[game.theme] };
  if (game.accent) {
    tokens.accent = game.accent;
    // On the nintendo theme the header is the accent color.
    if (game.theme === "nintendo") tokens["header-bg"] = game.accent;
  }
  if (game.slug && GAME_TOKENS[game.slug]) Object.assign(tokens, GAME_TOKENS[game.slug]);
  if (game.skin) Object.assign(tokens, SKIN_TOKENS[game.skin]);
  return tokens;
}

/**
 * The same tokens as inline custom properties, to scope a look to one element
 * (the live preview in settings) instead of the whole document.
 */
export function tokensToStyle(tokens: Record<string, string>): Record<`--${string}`, string> {
  return Object.fromEntries(Object.entries(tokens).map(([name, value]) => [`--${name}`, value]));
}

/** `:root { --bg: …; … }` for a token set. Values are our own constants. */
export function tokensToCss(tokens: Record<string, string>): string {
  const body = Object.entries(tokens)
    .map(([name, value]) => `--${name}:${value};`)
    .join("");
  return `:root{${body}}`;
}

// --- Contrast (WCAG 2.x) ---------------------------------------------------------

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
