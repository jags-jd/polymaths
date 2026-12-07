# Home page: Spotlight, box-art shelf, nav-bar header and cover art

**Date:** 2026-12-07
**Status:** Accepted (Jan)
**Amends:** `docs/spec.md` (Home), `docs/themes.md` (Site header, Cover art), `docs/adding-a-game.md`, the "minimal" header decision of 2026-11-17

## Context
Jan didn't like the home page's game cards (a coloured band with the title, then %, bar and "X of Y done") or the minimal header, and wanted the cards to show each game's cover art. Options were prototyped in `docs/design/home-options.html` (headers A nav bar / B dark HUD / C greeting; cards 1 box-art shelf / 2 cover banner / 3 continue rows / 4 spotlight).

## Decision
- **Header A, nav bar:** logo, **Games** and **Profile** links (current page marked), a **game search** box ("Find a game", moved from the home page), the avatar or Sign in. 56px tall. **Update (Jan, later the same day):** the header is the same clean white bar on every page, games and profiles included: no game colours, no coloured stripe underneath (Yoshi's red and Mario's blue), no game fonts; Jan's red Polymaths logo replaces the checkmark + wordmark. The profile presets' header touches (colours, FF7R's grid, Elden Ring's capitals) went with it. On phones the links go (the logo is Games, Profile is in the avatar menu) and search sits behind a button.
- **Home: Spotlight + box-art shelf.** A signed-in player's most recently played game is the **Spotlight**: big cover, title, platforms, a % ring in the game's colour, "X of Y done", the section last ticked in ("Yoshi's Island: 7% done"; never a spoiler section) and Continue. Every other game is a **box-art tile** below (started first, with a % badge and a progress line along the cover's bottom edge, then the rest, "Not started"). Visitors and players with nothing ticked get the shelf only. No separate "My games" / "All games" headings.
- **Cover art per game:** `public/games/<slug>/cover.*`, an art-manifest entry `cover` (source, owner, `official-unlicensed`), and `data/games/<slug>/cover.json` saying how it's framed in the 3:4 box: `fit` (`cover` crops; `contain` shows the whole box over a blurred copy, for wide or square covers like the SNES box), a focal point `x`/`y` and a `zoom`.
- **Cover crop tool** at `/dev/covers` (Jan asked for one): drag, zoom and choose the fit with live previews of the real tile and Spotlight; Save writes `cover.json`. It only exists under `pnpm dev` (404 in production builds) and only writes the repo, so crops still go through PRs like any content change (no admin editor).

## Consequences
- The current covers are low-resolution copies from English Wikipedia (sources in each `art.ts`). FF7R's is the base game's cover, not Intergrade's. Better, portrait versions (Super Famicom box, Yoshi's Switch case) can replace them later: swap the file, keep the entry's source honest, re-frame in the tool.
- All covers are `official-unlicensed`: replace or license them before going public (phase 1.0, CLAUDE.md "Art policy").
- `data:validate` checks `cover.json` (schema, and a `cover` entry to crop).
