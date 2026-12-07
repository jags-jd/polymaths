import type { AchievementTier, Game, SkinName, ThemeName } from "@/lib/games/schema";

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

export const THEMES: Record<ThemeName, ThemeTokens> = {
  default: {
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
    "header-stripe-size": "6px",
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
};

/** The profile header's band in the default look (docs/design/profile.html). Profile presets (phase 0.5, step 5) add one per preset. */
export const PROFILE_BAND = "linear-gradient(135deg, #1B3A35, #16202B 60%)";

/** The crown on a game box at 100%. */
export const PROFILE_CROWN = "#F0C75E";

/** Fallback for a game without an entry: its header colour on the default background. */
export function profileBox(game: Pick<Game, "slug" | "theme" | "accent" | "skin">): ProfileBox {
  return PROFILE_BOXES[game.slug] ?? { fill: gameTokens(game).accent, empty: THEMES.default.bg };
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

/**
 * Per-game overrides on top of the theme and accent, for games whose mockup
 * changes more than the accent (docs/themes.md, "Per-game accents").
 */
export const GAME_TOKENS: Record<string, Record<string, string>> = {
  // Stellar Blade's own palette (Jan, 2026-12-02); see docs/themes.md. Extra keys:
  // placeholder-tint (how much hue each gallery placeholder takes) and
  // ring-ornament (a HUD frame around the summary ring).
  "stellar-blade": {
    // Coral on plum-black (Jan, 2026-12-02).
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
    "placeholder-tint": "16%",
    "ring-ornament": "brackets",
  },
  "yoshis-crafted-world": {
    bg: "#F2F6EC",
    "surface-2": "#F2F6EC",
    border: "#DCE6D2",
    text: "#1C2619",
    muted: "#4D5A47",
    "done-bg": "#EEF7E9",
    "done-border": "#1F7F2D",
    "header-stripe": "#E5202E",
    "header-stripe-size": "6px",
  },
};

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
