# Themes, Skins and Icons

> Every game page uses the same components. What changes is the **theme** (tokens), optional **per-game accent**, the **section layouts**, the **icon set**, and — rarely — a **custom skin**.
> The mockups in `docs/design/` are the reference. Match them.

---

## How it fits together

```
Game.theme   → base tokens (colors, fonts, radius, header style)
Game.accent  → overrides the accent (and header color where the theme says so)
Section.layout → rows | cards | gallery
Game.skin    → optional: replaces the section + entry renderers entirely (e.g. smw-save-file)
icons        → components/icons/<slug>/, each with an outline and a filled state
```

Themes are CSS variables defined as TypeScript constants in `lib/themes/tokens.ts` (theme → game `accent` → per-game overrides in `GAME_TOKENS` → skin, via `gameTokens`; every registered game's final tokens are contrast-tested). A game page renders `<ThemeStyle game={game} />`, a `<style>` that sets them on `:root` while the page is on screen (`components/themes/PageStyle.tsx`: client navigation keeps the page you left mounted but hidden, so its sheet is switched off with `media="not all"` when React hides it; never render a bare document-wide `<style>` in a page), so the site header (outside the page, in the root layout) follows the theme too; elsewhere the header and body fall back to the default look (`.site-header` in `app/globals.css`). Components only use the variables (`bg-(--surface)`, `text-(--text)`), never raw hex. Skins add their own prefixed tokens (`--smw-frame`, …) in `SKIN_TOKENS`. Theme fonts load through `next/font` in `app/layout.tsx` with `preload: false` (Nunito 400–900, Press Start 2P, Pixelify Sans 500–700, Inter, Space Grotesk 500/700, Cinzel and EB Garamond (variable) so far; Rajdhani arrives with FF7R).

### Token list (every theme defines all of these)

**Site header** (`components/layout/SiteHeader.tsx`): **the same clean white bar on every page** (Jan, 2026-12-07): no game or profile colours, stripes or fonts. 56px tall, a 1px `#E7E5E2` hairline underneath, Inter. Jan's red **Polymaths logo** (`components/layout/Logo.tsx`, `public/brand/polymaths-logo.png`: a trimmed, transparent 120px-tall copy of Jan's file, shown 28px tall), **Games** and **Profile** links (`HeaderNav`; the current one gets a light grey pill), the game search ("Find a game", `HeaderSearch`: a grey box with a dropdown of links), and the avatar or a "Sign in" pill. On phones the links are hidden and search is a button that opens the box under the bar. Content is 1040px wide to line up with a game page. `.site-header` in `app/globals.css` pins `--header-bg` / `--header-text` for itself, so a game page's tokens on `:root` never reach it; games still define `header-bg` / `header-text` / `header-stripe` (cover placeholders use them, and the contrast test checks them).

`--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--muted`, `--accent`, `--on-accent` (text on accent), `--done-bg`, `--done-border`, `--header-bg`, `--header-text`, `--header-stripe`, `--radius-card`, `--radius-control`, `--radius-box` (tick boxes; `--radius-control` is a pill in some themes), `--name-weight` (entry names on rows and tiles), `--font-body`, `--font-display`, `--display-case` (`none` or `uppercase`), `--shadow-card`.

**Per-game extras** in `GAME_TOKENS` (not every theme needs them): `--placeholder-tint` (how much of a stable per-entry hue a gallery placeholder takes; off unless set) and `ring-ornament` (`brackets`: a HUD frame around the summary ring). `TICK_WORDS` (same file) gives a game its tick word.

Contrast: `--text` on `--bg`/`--surface`, `--muted` on `--surface`, and `--on-accent` on `--accent` must all be at least 4.5:1. A unit test checks every theme.

---

## The themes

### `default` — clean white, for every game without a look of its own

**New games use `default`** (Jan, 2026-12-08). A game gets its own theme, accent or overrides only when Jan asks for one. The import tool warns when a game JSON picks another theme.

Used by Stellar Blade, FF7 Remake Intergrade and Donkey Kong Bananza (moved here from their own looks on 2026-12-08), the profile Default look and settings.

| Token | Value |
| ----- | ----- |
| bg / surface / surface-2 / border | `#FFFFFF` / `#FFFFFF` / `#F5F5F4` / `#E7E5E2` (the site header's hairline) |
| text / muted | `#18181B` / `#5F5F66` |
| accent / on-accent | `#18181B` (ink, one for every game; Jan 2026-12-08) / `#FFFFFF` |
| done | `#F5F5F4` with an ink border |
| fonts | Inter (body), Space Grotesk 700 (display) |
| shape | cards 14px radius with a faint shadow, 10px controls |

Signature: progress ring, category chips, gallery cards with "Image" slots for bosses and suits.

**Retired looks (2026-12-08):** Stellar Blade's coral on plum-black (`#110D12` / `#FF8A80`, HUD brackets around the ring, tinted suit placeholders) and FF7R's `square` checklist. Both live on as profile presets: `stellar` (`STELLAR_PALETTE` on `DARK_DEFAULT`, the old dark default) and `square`.

### `nintendo` — Nintendo games

| Token | Value |
| ----- | ----- |
| bg / surface / border | `#F4F4F6` / `#FFFFFF` / `#E3E4E8` |
| text / muted | `#1F2329` / `#5F6470` |
| accent / on-accent | `#E60012` / `#FFFFFF` |
| header | solid accent-colored bar, white text, white pill search |
| fonts | Nunito 800–900 (display and body) |
| shape | cards 20–24px radius with a soft `0 2px 0` bottom shadow, pill buttons |
| ticked chip | fills accent, white text; icon chips (flowers, coins, hearts) stay light with the icon filled |

**Per-game accents:**

- **Yoshi's Crafted World:** layout `cards` (the mockup; Jan, 2026-11-18). Accent `#1F7F2D`; `header-bg` green with a red (`#E5202E`) `header-stripe` (used by cover placeholders, not the site header); page `#F2F6EC`, borders `#DCE6D2`, text `#1C2619`, muted `#4D5A47`, done cards `#EEF7E9`. Hearts and Red Coins stay red.
- **Super Mario World:** `header-bg` red `#D3202A`, `header-stripe` blue `#1E4FBF` (cover placeholders, not the site header); uses the `smw-save-file` skin below.

### `souls` — FromSoftware games (Elden Ring; future Dark Souls, Bloodborne, Sekiro)

| Token | Value |
| ----- | ----- |
| bg / surface / border | `#0B0A08` / `#15130F` / `#3A3326` |
| text / muted | `#E8E1CF` / `#A99F89` |
| accent / on-accent | `#C9A25A` / `#0B0A08` |
| fonts | EB Garamond 17px (body), Cinzel 700 uppercase (display) |
| shape | square corners (2–3px, tick boxes and spoiler labels too), thin bronze borders, no shadows; entry names weight 500 |
| extras | small gold ornament line (two rules, a diamond, two dots) under the game title |
| tick word | **Felled**, in Cinzel, gold, across the tile for a moment |

### `square` — the FF7 Remake profile preset (no game uses it since 2026-12-08)

| Token | Value |
| ----- | ----- |
| bg / surface / border | `#0B0F13` / `#121A22` / `#253242` |
| text / muted | `#E6EEF5` / `#93A4B5` |
| accent / on-accent | `#4FE0B0` (mako green) / `#06120E` |
| fonts | Inter (body), Rajdhani 700 uppercase (display) |
| shape | 6–8px radius, sharp chips |
| header | dark with a faint mako grid pattern and an accent bottom border |

Icons: vinyl disc (music discs), red materia orb (summons), sword (weapons), dress (bridal outfits), card (Battle Intel, flyers, Fort Condor).

---

## Cover art (home page, 2026-12-07)

Every game has box art for the home page's Spotlight and shelf (`docs/decisions/2026-12-07-home-spotlight-and-covers.md`): `public/games/<slug>/cover.*`, the art manifest's `cover` entry, and `data/games/<slug>/cover.json`, which frames it in a 3:4 box (`lib/games/cover.ts`):

- `fit: "cover"` fills the box and crops; `fit: "contain"` shows the whole cover over a blurred, darkened copy of itself (for covers that aren't portrait, like Super Mario World's SNES box).
- `x` / `y` (0–100): the focal point, where the image sits and what it zooms around. `zoom`: 1–4.

`components/games/CoverArt.tsx` draws the frame (`next/image`); without a cover it shows the themed placeholder (initials + "Image" in the game's header colours). The progress line, % ring and badge use the game's `PROFILE_BOXES` colour.

The profile's **Games** boxes (`components/profile/GameBoxes.tsx`) use the cover too (Jan, 2026-12-08): the whole cover greyed and dimmed, with a full-colour copy clipped from the bottom to the game's % (`clip-path: inset(…)`), a white line at the fill edge, and a dark shade top and bottom for the title and numbers. A game without a cover keeps the old fill-up box in its `PROFILE_BOXES` colours.

**All dev tools** are listed at `/dev`, each with what's left to do. The cover, hero and card tools share one game picker (`components/dev/GamePicker.tsx`): search by title, or filter to games missing an image or with unsaved edits; the arrows step through what the filter leaves.

**Cover tool:** run `pnpm dev` and open `/dev/covers`. Pick a game (games without a cover say "No cover").

- **Add or replace the image:** drop a PNG, JPEG, WebP or AVIF (under 5 MB) on the drop zone or click to choose; the previews show it at once, before anything is saved. Fill in **Where it came from** (alt text, source URL, owner, license: the art policy; only `original` art may skip the source).
- **Frame it:** drag the cover (or arrow keys, Shift for bigger steps), zoom with the wheel, the slider or + / −, choose the fit, and check the live previews (the real Spotlight and shelf tiles at desktop and phone size).
- **Save** writes only what changed: the image as `public/games/<slug>/cover-<hash>.webp` (made small first, see below; named after its contents, so a replaced cover never shows the old picture from Next's 4-hour image cache or the browser's), the art.ts `cover` entry, `cover.json`, and for a game's first cover its registry line. The replaced image is deleted. It checks everything `data:validate` does first and writes nothing if something is wrong. Commit the files it lists.

The page is a 404 in production builds and the save action refuses outside development. File edits are in `lib/games/cover-image.ts` (unit-tested).

**Covers are saved small, automatically** (Jan, 2026-12-08): whatever you drop in the cover tool or the import tool is saved as a WebP, longest side at most 1000px (never enlarged), quality 82 (`lib/games/optimize-cover.ts`, using `sharp`, a dev dependency). That stays sharp at 2× zoom and keeps a cover around 15–180 KB. `pnpm covers:optimize` does the same to every existing cover (it skips ones already done, and keeps a file when the WebP would be bigger).

## Showcase (profile, 2026-12-08)

Jan chose **Poster** for the hero and **Tier plates** for the shelf from `docs/design/showcase-options.html` (2026-12-08). Code: `components/profile/Showcase.tsx`.

- **Trophies, not icons:** every achievement shows its tier's trophy (`components/profile/TrophyImage.tsx`), the same in every game: Jan's art in `public/trophies/{bronze,silver,gold,platinum}.webp`, listed in `data/trophies/art.ts` (`original`, owner Jan). Their navy background was cut out before saving. `data:validate` checks every tier has a file. The settings Showcase editor uses them too. The line badges (`AchievementBadge`) remain only for spoiler cards.
- **Hero, platinum with an image ("Poster"):** the game's platinum hero image fills the card; the trophy, tier pill, title and game sit on a solid dark box (`#0E0C0C` at 90%) at the bottom left. No gradients. Hover: the border turns platinum (drawn inside, since the carousel clips anything outside) and the image eases in 3%.
- **Hero, everything else** (gold/silver/bronze featured, or a platinum whose game has no image yet): the game's colour, solid (`profileHero(game).mid`, white text, contrast-tested), with the trophy large at the top right. Hover: the border turns the tier's edge colour and the trophy tilts.
- **Shelf, tier plates:** one look per tier on every profile look (`TIER_CARDS` in `lib/themes/tokens.ts`: card tint, edge, tier-word colour; text `TIER_CARD_TEXT` / `TIER_CARD_MUTED`; contrast-tested). Trophy beside the words from `sm`, above them on phones. Hover: the border firms up to the edge colour, the card lifts 2px and the trophy tips. Only on devices that can hover; motion off with `prefers-reduced-motion`.

**Hero images:** the art manifest's `hero` entry (`public/games/<slug>/hero-<hash>.webp`) and the game's line in `data/heroes.json` (`x` / `y` focal point, `zoom` 1–4; the image always fills the frame, which is wide on desktop and nearly square on phones). `getHero` in `lib/games/load.ts`; `showcaseCards` takes it as an argument, because `lib/profiles/showcase.ts` is also bundled for the browser and must not pull in the game registry. Only platinum cards get it.

**Hero tool:** run `pnpm dev` and open `/dev/heroes`. Pick a game (games without one say "No image"), drop an image (wide works best, about 2200 × 600), fill in **Where it came from**, then drag the desktop preview (or arrow keys, Shift for bigger steps; wheel, slider or + / − to zoom) and check the phone preview. Both previews are the real featured card. **Save** writes the image as WebP (longest side at most 2200px, `optimizeCover(…, HERO_MAX_SIDE)`), the art.ts `hero` entry and `data/heroes.json`, deletes a replaced image, and checks everything `data:validate` does first. Commit the files it lists. A 404 in production builds; the save action refuses outside development.

**Achievement cards (Jan, 2026-12-14):** a gold achievement can have its own portrait trading card (5 × 7). On a profile, **every earned achievement with a card** shows in the **card row**, between the featured hero and the shelf: the whole card image (it carries its own words; the `<article>` has the "Gold: name, game" label and the image its alt text), 4 across on desktop, 2 on phones, up to 16 (`CARD_ROW_MAX`). It's automatic: card achievements are never featured or on the shelf, don't take one of the 12 showcase places, and aren't in the settings editor's list (`resolveShowcase`, `earnedForShowcase` and `checkShowcaseChoice` leave them out; `cardRow` lists them). A spoiler card the viewer hasn't earned shows face down ("tap to reveal"). Hover: the card lifts, tips 1° and glows in the tier's edge colour (motion off with `prefers-reduced-motion`). Data: the game's art.ts entry `"card-<achievement id>"` (`public/games/<slug>/card-<hash>.webp`); rules in `lib/games/cards.ts` (`CARD_TIERS` = gold only); `getCard` in `lib/games/load.ts`, passed in like `getHero`. `data:validate` refuses a card for an unknown, retired or non-gold achievement.

**Card tool:** run `pnpm dev` and open `/dev/cards`. Pick a game (the picker shows how many of its golds have a card) and a gold achievement, drop the card image, fill in **Where it came from**, check the desktop and phone previews, **Save**. It writes the image as WebP (longest side at most 1000px), the art.ts entry, deletes a replaced image, and checks everything `data:validate` does first. **Remove card** takes the entry and its image away (the achievement goes back to the ordinary showcase). Commit the files it lists. A 404 in production builds; the actions refuse outside development.

## Section layouts

| Layout | Use for | Notes |
| ------ | ------- | ----- |
| `rows` | Lists of single things to tick (missions, quests, cans) | A tile per entry with a tick box, name and note, three to a row on desktop. SMW's skin draws its own rows |
| `cards` | Entries with grouped trackables (a chapter with quests, discs, weapons) | Full-width card per entry, groups with small headings |
| `gallery` | Things you collect and want to see (bosses, costumes, legendary items) | Grid of square/portrait tiles with art or placeholder, "Defeated"/"Owned" badge |


### Shared layouts (`components/checklist/layout/`, phase 0.4)

Every game without a skin renders `<ChecklistPage>`: `SummaryCard` (progress ring, "Game checklist", title, "X of Y done", stat tiles, in-game search, a "Hide done" switch, and "Reveal all spoilers" when the game has spoilers), `SectionNav`, one `SectionBlock` per section, then `GoalsSection`.

- **Section nav** (`SectionNav`): jump links with each section's %, one swipeable line at every width, sticking to the top of the screen (60px). The overall % leads the line and stays pinned on its left; the section you're reading has the accent border and `aria-current="location"`, and the line scrolls to keep it in view.
- **Hide done** (`localStorage` `pm-hide-done-<slug>`, per game, off by default): finished entries drop out of sections; a finished group shrinks to its heading ("✓ Limgrave 20 / 20"); a section with nothing left says "All N done". Extras groups aren't filtered.
- **Tick feedback** (`components/checklist/tick-fx.ts`, hooked up by `useTickFx` / `useTickFeedback` in `TickFeedback.tsx`; Jan chose option D with sound and vibration from `docs/design/tick-options.html`, 2026-12-07), on every trackable in every layout and the SMW skin:
  - **Tick on:** the icon or box squashes and springs back, a checkmark draws itself in, a small burst of pieces in the game's colours flies out (square pixels for Mario; the page's `--accent` for a game without its own entry in `FEELS`), a short blip plays (each tick in a set two semitones higher), and Android phones buzz (12ms). A game with a tick word also flashes it across the tile (`pm-tick-word` in `globals.css`; Elden Ring's "Felled").
  - **Set finished** (the last pip of a pips trackable, or a meter tapped to its top): the set's buttons wave in turn, its host (`data-fx-host`: the SMW level row, the card) flashes in the accent, a bigger burst, "All N!" floats up, a four-note chord, a longer buzz. Set buttons carry `data-fx-set` (the trackable id).
  - **Tick off:** a small settle and a lower, quieter blip; no burst.
  - Only in `edit` mode (a visitor's tap asks them to sign in; another player's list is read-only) and only after a click, never on load. `prefers-reduced-motion` turns off everything that moves; sound and the buzz stay. Animations use the Web Animations API (not classes: React rewrites a button's `className` when it flips, which would cut a class animation short) and the pieces fly in a fixed overlay on `<body>` (`[data-tick-fx]`), so `overflow: hidden` tiles don't clip them. Sound is made in the browser (WebAudio), no audio files. E2E: `tests/e2e/tick-feel.spec.ts`.
- **`cards`** (Yoshi's Crafted World): `EntryCard` shows kind, name, "x / y found" and a % pill, then the trackables in data order. Consecutive checks share a chip row (`CheckChip`, filled with the accent when done); pips are icon buttons (`PipRow`); meters are `max` steps you tap like a health bar (`MeterRow`). Pips and meter steps share a 10-column grid (28–32px targets, 22px icons), so a 20-step meter is two rows of 10 and flowers line up with coins. An entry with trackables marked `side: "back"` is a **two-sided card** (`CardSides`, shadcn `tabs`); the rest go on the front. The tabs show each side's count and a tick when that side is done; both faces stay rendered in one grid cell, so the card is as tall as its taller side and never resizes; turning rotates them 180° in 3D (`motion-safe:` only) and the face turned away becomes `invisible` and `inert` half-way through, so only one side is ever seen, and a search hit on the back turns the card over. Entries with only one kind (bosses) stay one-sided. A `group` ("Craft requests", "Flip Side") sits in a tinted sub-panel (`--surface-2`; `--surface` at 70% on a finished card). A filled icon grows from 90% to full size and chips and icons shrink slightly while pressed (transitions, `motion-safe:`); the tick feel above adds the bounce, burst and sound; a card at 100% fades to the done colours with a soft glow.
- **`rows`** (Stellar Blade): `RowItem` is one button per entry whose only trackable is a check: tick box, name, note; three columns on desktop, two on tablets, one on phones, tiles in a row stretch to the same height. A finished row steps back (muted name, quiet border) so what's left stands out; its filled box is the one bright mark. The note is the button's description (`aria-describedby`), so repeat entries (Elden Ring's many Night's Cavalry) are told apart by screen readers. Any other entry (a camp meter) is an `EntryCard` in the same grid; a card with a single meter drops the "x / y found" line, since the meter shows its own count.
- **`gallery` sections** (bosses, Nano Suits): the same tiles as gallery extras (`Tile`) on one grid (`GALLERY_GRID`): 104px wide on phones (three across) and 128px from `sm`. Undone tiles show an empty ring where the tick badge goes.
- **Entry groups:** consecutive section entries with the same `Entry.group` sit under a small uppercase sub-heading with a thin bar and their score (accent with a tick once finished), sticking just below the section nav, in every section layout (not inside extras groups). `data:validate` rejects a group that appears in two places in one section. A group whose entries are all hidden spoilers shows "Hidden" with no name or score (a region name can be the spoiler, e.g. Elden Ring's Haligtree), and neighbouring hidden groups merge under one heading (`entryRuns` in `lib/games/visibility.ts`); the name comes back once any entry is revealed or done.
- **Notes** show under the name on row tiles and gallery tiles (clamped to three lines on tiles).
- **Extras:** `gallery` groups are square tiles (`GalleryGroup`: placeholder initials until art exists, a tick badge when owned); `chips` groups are a chip per entry.
- **Spoilers:** a hidden entry is a single "Spoiler · tap to reveal" button (cards), an eye and a "Spoiler" label where a row's tick box would be (rows; tapping reveals, it never ticks), or an eye tile labelled "Spoiler" (gallery); nothing in it is named, not even in aria-labels. One rule in `lib/games/visibility.ts`; reveal state and the per-game switch (`localStorage` key `pm-reveal-<slug>`) live in `ChecklistUiProvider`.
- **Search:** `SearchBox` filters entry names and trackable labels (`searchGame`), never hidden spoilers; picking a result scrolls to the entry and highlights it.
- Icons: `TrackableIcon.tsx` maps icon keys to our own art (Yoshi's flower, red coin, heart) or lucide line icons for chips; unknown keys fall back to a tick.

## Loading skeletons

While a page loads (anything behind `<Suspense>`: your progress, a profile, settings) it shows grey blocks in the shape of what's coming, never a spinner or blank space (Jan, 2026-12-08, "style A"). `components/loading/Skeleton.tsx` has the pieces (`Bone`, `BoneLines`, and `Loading`, the `role="status"` region that says "Loading …" once to screen readers); `components/loading/PageSkeletons.tsx` has one skeleton per page: home, game checklist (the shared layout, or the save file for SMW), profile, settings, onboarding.

- A bone is the current text colour at 10% (`bg-current/10`), so it reads on every theme with no new tokens. Skeletons sit inside the page's own wrapper and take its theme: a game page's skeleton is in the game's colours and shows its title (known before anything loads).
- The pulse runs only with `motion-safe`.
- A new page with a `<Suspense>` gets a skeleton in its shape. When you change a page's layout a lot, update its skeleton so nothing jumps when the content arrives.
- Test: `tests/e2e/loading.spec.ts` (JavaScript off, so the page stays in its loading state).

## Custom skins

A skin replaces the section and entry renderers for one game. Allowed only when it's clearly worth it, and it must still use the shared progress engine and trackable components.

### `smw-save-file` — Super Mario World

Inspired by a save-file / course-list screen.

- Page `#FFF1BF` with a faint dot pattern.
- Each world (and the summary and Whole game cards) is a **panel**: a `#F8C030` title bar over a `#FFFBEA` body, 3px `#6B4700` border, 16px radius, `0 4px 0 #6B4700` shadow. The body runs to the border on the left, right and bottom (no gold around it, Jan 2026-11-17); a 3px brown line separates it from the title bar.
- **Two fonts, fixed (Jan, 2026-12-02):** **Press Start 2P** (`--font-pixel`) for titles (h1, world and goal headings, COMPLETE, the %) and every number (`Score`), sized small because it's wide; it has one weight, so no bold. **Pixelify Sans** (`--font-body`, 500–700) for everything else: level names (bold, 15px / 17px from `sm`), stat labels, world tabs, goals and the "done" line. Locked by `tests/unit/lib/themes/smw-fonts.test.ts` and the SMW font E2E; don't change them when adding games or fonts.
- **Title bars:** world name with a 2px white text-shadow, and the score on the right. No chevrons or arrows.
- **Rows:** rounded (10px) bars, alternating `#FBE3F0` / `#FAD27A`, ~4px apart, no labels.
- **Proportions:** every pixel icon is drawn at the same scale, `--smw-px` screen pixels per art pixel: **2** from `sm`, **1.5** on phones. So a 16-pixel exit is 32px and a 12×16 Dragon Coin is 24×32px on desktop. Rows are 48px (40px on phones). Names column ~330px, then exits, then coins (as wide as the world's biggest set), then moon, all column-aligned.
- **Phones:** icons sit on one line under the name; world tabs are one swipeable line; no horizontal page scroll.
- **Summary panel:** striped red progress bar and a two-column score list (one column on phones).
- The "World complete" badge **reserves its space** so nothing moves when it appears (just the star on phones). A tab gets a star when its world is complete.
- **Whole game:** goals tick themselves (`auto`, see `data-model.md`), so they are flat cards, not buttons, each showing its progress ("52/96 exits").
- **Search and spoilers (phase 0.4):** the skin sits inside the shared `ChecklistUiProvider`. The summary panel has the shared `SearchBox`, restyled by overriding its tokens locally (white field, brown frame, blue focus; `SEARCH_TOKENS` in `SummaryPanel.tsx`), and the "Reveal all spoilers" switch when the game has spoilers. A level row's `id` is its entry id, so a result scrolls to it and rings it in blue. Spoiler rows (the Special Zone) blur the name; tapping reveals that row, and the switch reveals all (`pm-reveal-super-mario-world`).

---

## Icons

### Pixel icons

All game icons we draw are **original pixel art**, rendered by one component:

```tsx
<PixelIcon map={DRAGON_COIN} palette={palette} state="filled" | "outline" size={46} label="Dragon Coin 3" />
```

- `map` is an array of equal-length strings, one character per pixel (e.g. `#` outline, `o` base, `h` highlight, `s` shade).
- The component merges horizontal runs into `<rect>`s, uses an integer `viewBox`, and sets `shape-rendering="crispEdges"`.
- **Outline state:** only the outline pixels (and a faint hint of inner detail) in `#8C7A4A`-family brown, or the theme's muted color on dark themes.
- **Filled state:** full palette with a dark navy (`#1B1F4A`) outline on light themes.
- Size with CSS (`width: clamp(...)`, `height: auto`) so icons scale on phones.

### Super Mario World set (from the mockup)

Maps live in `components/icons/super-mario-world/pixel-maps.ts` (license `original`); `PixelIcon` is in `components/icons/pixel/`.

| Icon | Used for | Filled look |
| ---- | -------- | ----------- |
| `exit` | Normal exits | Red rounded tile, bevel highlight/shade, white pixel **M** with dark-red drop shadow |
| `key` | Secret exits | Gold key with round bow, keyhole, two teeth |
| `switch-yellow`, `switch-green`, `switch-red`, `switch-blue` | Switch Palaces | Dome with white **!** on a striped gold base, in the palace's color (yellow, green, red-pink, periwinkle blue) |
| `castle` | Castles and fortresses | Purple rounded tile with white pixel castle (crenellations, windows, door) |
| `dragon-coin` | Dragon Coins | Tall gold oval, highlight left, orange shade right, embossed ring, raised centre bar |
| `moon` | 3-Up Moons | Smiling yellow crescent with dark outline and pale highlight |
| `bowser-door` | Bowser's Front/Back Door | Arched wooden door with a gold knob in a grey stone frame (new for Polymaths, 2026-11-14) |

### Yoshi's Crafted World set

Daisy (Smiley Flowers, outlined → white petals + yellow centre), red coin (outlined → red with shine), heart (outlined → red with highlight), egg (decoration). Currently smooth vector icons; may move to pixel style later.

### Other games

Stellar Blade, Elden Ring and FF7 use image tiles for bosses/costumes (official art allowed in the personal phase — see CLAUDE.md Art policy) and simple vector icons for chips.

---

## Profile presets (phase 0.5 step 5)

A player's public profile (`/u/[ign]`) is drawn in one of the site's looks, chosen in `/settings/profile` ("Look"). Reference: `docs/design/profile.html` (its preset switcher).

- **Stored** in `profiles.theme` (jsonb) as structured options, read through `lib/profiles/theme.ts`: reading never fails (anything unknown reads as the default), saving is strict and keeps keys it doesn't know. The presets (stored names, never renamed): `default`, `card`, `stickers` (2026-12-17), `smw` (#25), `yoshi`, `stellar`, `souls`, `square` (#26). **Only `PICKABLE_PRESETS` are offered: Big type (`default`), Player card (`card`) and Sticker sheet (`stickers`)** (Jan, 2026-12-17); the game looks (Yoshi too, since 2026-12-17) keep their tokens but are hidden, and a profile saved with one reads as Big type. To bring one back, add it to `PICKABLE_PRESETS`. See `docs/decisions/2026-12-08-simpler-profile-look.md` and `docs/decisions/2026-12-17-paper-profile-looks.md`.
- **Tokens:** `PROFILE_PRESET_TOKENS` in `lib/themes/tokens.ts` = the theme's tokens plus the profile-only ones in `PROFILE_TOKEN_NAMES` (band, panel head colours and rule, panel border width, title shadow, `display-size` and `display-weight`, `font-number`, avatar radius, page pattern, totals, the rule under the band, body size). `<ProfileThemeStyle>` applies them to the whole document; the site header ignores them (white everywhere, 2026-12-07). Every preset is contrast-tested (`tests/unit/lib/themes/tokens.test.ts`).
- **Display lettering** scales by `--display-size` and uses `--display-weight` (`DISPLAY` in `components/profile/Panel.tsx`): Press Start 2P is 0.62× and weight 400, never faked bold. Titles also take the theme's `display-case` (capitals for Elden Ring and FF7R). (The site header no longer uses them: it's the logo image since 2026-12-07.)
- **More than a token:** the profile page sets `data-preset` and `data-tone` (`light` for `smw` and `yoshi`, `LIGHT_PRESETS`). Components use `in-data-[preset=smw]:` for SMW's chunky brown frames and gold panel heads, `in-data-[preset=souls]:` for Elden Ring's ornament under the name, and `in-data-[tone=light]:` for tier discs on the shelf (light tier colours are too faint as lines on a light page).
- **Paper looks** (Jan, 2026-12-17; `docs/design/profile-default-options.html`, learned from verdiqt.app; `docs/decisions/2026-12-17-paper-profile-looks.md`): a cool paper page `#ECEBF1` with a dot grid, ink `#16151A`, the logo red (`hot` for fills, `hot-text` for red text) and cobalt (`cool`), Onest text, no panels (sections sit on the paper). **Big type** (`default`): Bricolage Grotesque; small avatar and IGN, then the name huge with a red full stop (CSS `::after`, empty alt), the bio, the totals as big numbers on a ruled line, a handwritten note (Gochi Hand, `font-hand`) with an arrow under "at 100%" naming the game, and a tilted ink ribbon of the player's games (`GameRibbon`, still); featured poster split into image and ink panel; shelf a ruled list; games a small cover beside a big % and a bar, 3 across. **Player card** (`card`): Tektur; the header is a red card with a cobalt edge and a dashed line inside, the avatar a tilted photo, "Player" kicker, the totals white round buttons (gold for "at 100%"), Edit tilted on the card's edge; featured caption a white plate; shelf die-cut stickers, tilted; games cartridges. **Sticker sheet** (`stickers`): Tektur; the avatar a die-cut sticker, the totals chips with a hard ink shadow (red for "at 100%"), ink-framed featured card, shelf tiles in a 6-column grid (platinum in cobalt), covers in ink frames with a % badge. All of it is `app/profile-looks.css` (unlayered, so it beats Tailwind's utilities; `!important` only against inline styles), keyed on `data-preset` and the `data-pf` hooks in `ProfileHeader`, `Panel`, `Showcase` and `GameBoxes`. Parts only one look shows (`kicker`, `note`, `ribbon`, `box-bar`) are `hidden` by default. The page clips horizontal overflow (`overflow-x-clip`) for the ribbon.
- **Per preset (hidden game looks):** Yoshi — **Cardboard craft** (Jan, 2026-12-08; `docs/design/profile-yoshi-options.html` direction 1, screenshots `profile-yoshi-desktop.png` / `-phone.png`): Nunito 900, kraft-paper page (`pattern-image`), card-stock panels with a stitched seam, section titles on green felt labels (cut corners), a cut-paper hillside in the band (`BAND_SCENE` spans in `ProfileHeader`, hidden on other looks), no red rule, felt avatar and Edit button, luggage-tag totals, taped carousel, stitched shelf plates, sewn game boxes. Everything more than a token is one block at the end of `app/globals.css`, keyed on `[data-preset="yoshi"]` and `data-pf` hooks in the profile components; it's decoration only (no text on it). The accent is `#276E2C`, a shade under the labels' `#2E7D32`, so accent text clears 4.5:1 on the card stock. Stellar Blade — the checklist's coral on plum-black. Elden Ring — Cinzel capitals, Garamond at 17px, square corners and avatar, gold ornament. FF7 Remake — Rajdhani capitals at 1.1×, mako grid in the band. All but SMW have a plain page background.
- **Accent colour, background pattern, display font (#28–#30): removed** (Jan, 2026-12-08: too much control). Stored `accentColor`, `background` and `font` keys are ignored on read and kept on save, never deleted. A preset's own pattern (SMW's dots) still comes from its tokens.
- **Section order (#31):** `theme.sectionOrder`, the sections under the hero (`PROFILE_SECTIONS`: showcase, games). Default showcase, games. About (`bio`) was a section until 2026-12-17; the bio now sits in the header, and a stored `bio` is dropped on read. `normalizeSectionOrder` drops unknown or repeated names and appends missing sections in default order, so 0.6's new sections join at the end of old orders. The page and the preview render them in real DOM order (`profileParts` + `OrderedProfile` in `components/profile/ProfileBody.tsx`), never CSS `order`, so reading and tab order match. Settings: `SectionOrderList` (dnd-kit handle, keyboard Space / arrows / Space, plus up and down buttons). The default order isn't stored.
- **Settings** stays in the default look whatever the preset. Its live preview (#27) is the real `<ProfileBody>` (shared with `/u/[ign]`), rendered on the server and restyled in the browser: the chosen preset's tokens go on the preview element as inline custom properties (`tokensToStyle`), never on `:root`, with its own `data-preset`. It's `inert` and zoomed out (0.55× desktop, 0.8× phone). The section order (#31) feeds the same element.

---

## Sizing and spacing rules

- Touch targets: aim for 44px; the SMW skin uses narrower coin buttons (~26–46px wide, ≥52px tall) by design to keep coins tight.
- Icon height ≈ 1.5× the row's text cap height.
- Badges that appear on completion never change layout (reserve space with `visibility: hidden`).
- Everything works at 390px wide.
