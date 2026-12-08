import type { Game } from "@/lib/games/schema";
import type { ProfileTheme } from "@/lib/profiles/theme";
import { gameTokens, profileTokens, tokensToCss } from "@/lib/themes/tokens";

import { PageStyle } from "./PageStyle";

/**
 * Applies a game's theme tokens to the whole document (including the site
 * header, which sits outside the page) only while the page is on screen.
 * See `PageStyle`: a page you navigated away from stays mounted but hidden,
 * and its theme must not follow you to the next page.
 * The CSS is built only from our own constants, never from user input.
 */
export function ThemeStyle({ game }: { game: Pick<Game, "theme" | "accent" | "skin"> }) {
  return <PageStyle css={tokensToCss(gameTokens(game))} />;
}

/**
 * The same for a player's profile look. The preset is a name the theme schema
 * already checked; its tokens are our own constants.
 */
export function ProfileThemeStyle({ theme }: { theme: Pick<ProfileTheme, "preset"> }) {
  return <PageStyle css={tokensToCss(profileTokens(theme.preset))} />;
}
