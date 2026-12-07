import type { Game } from "@/lib/games/schema";
import { themeAccent, type ProfileTheme } from "@/lib/profiles/theme";
import { gameTokens, profileTokens, tokensToCss } from "@/lib/themes/tokens";

/**
 * Applies a game's theme tokens to the whole document (including the site
 * header, which sits outside the page) for as long as the page is mounted.
 * A plain <style> — not hoisted — so it goes away on client navigation.
 * The CSS is built only from our own constants, never from user input.
 */
export function ThemeStyle({ game }: { game: Pick<Game, "theme" | "accent" | "skin"> }) {
  return <style>{tokensToCss(gameTokens(game))}</style>;
}

/**
 * The same for a player's profile look. The preset is a name the theme schema
 * already checked; its tokens are our own constants. The accent, if any, is a
 * `#RRGGBB` that passed the schema and the contrast check (never raw CSS).
 */
export function ProfileThemeStyle({ theme }: { theme: Pick<ProfileTheme, "preset" | "accentColor"> & Partial<Pick<ProfileTheme, "background" | "font">> }) {
  return <style>{tokensToCss(profileTokens(theme.preset, { accent: themeAccent(theme), background: theme.background, font: theme.font }))}</style>;
}
