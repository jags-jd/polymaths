# Product Spec

> What every page does and how it behaves. Visual details live in `themes.md` and `docs/design/`.

---

## Users and accounts

- **Sign in** with Google or Discord on `/login`. No passwords, no email sign-up.
- **Onboarding** (`/onboarding`) on first sign-in: display name and IGN (in-game name).
  - IGN: 3–20 characters, letters, numbers and underscores; unique ignoring case; not reserved; not offensive.
  - A signed-in user without a profile is always redirected here.
- **IGN changes** are allowed from settings, max once per 30 days (old profile URLs stop working).
- **Sign out** from the avatar menu.

## Pages

### Home — `/`

*Redesigned 2026-12-07 (Jan; `docs/decisions/2026-12-07-home-spotlight-and-covers.md`, prototype `docs/design/home-options.html`).*

**Signed out:** short pitch, a sign-in button, and every supported game as a **box-art tile** (its cover, title, "Not started").

**Signed in:**

1. **Spotlight** — your most recently played game, big: its cover over a blurred copy, title, platforms, a % ring in the game's colour, "X of Y done", the section you last ticked in ("Yoshi's Island: 7% done"; a spoiler section is never named) and Continue. With nothing ticked yet: "Nothing ticked yet, Kiko. Pick a game below to start." instead.
2. **Games** — every other game as a box-art tile: started ones first (most recently played first, with a % badge, a progress line along the cover's bottom edge and "X of Y done"), then the rest ("Not started").
3. **Friends' activity** — recent completions by people you follow ("**Kiko** cleared **Donut Plains** in Super Mario World · 2h ago"). 30 most recent; spoilers blurred. *(Phase 0.6.)*

**Game search** is in the site header on every page ("Find a game"): type and the matching games drop down as links (every word, any order, ignoring case, accents and punctuation); Enter opens the first, ↓/↑ move through them, and it says so when nothing matches.

Code: `app/(public)/page.tsx`, `components/home/Spotlight.tsx`, `components/home/Shelf.tsx`, `components/games/CoverArt.tsx`, `lib/games/my-games.ts`, `components/layout/HeaderSearch.tsx`.

### Game checklist — `/games/[slug]`

Public to view. Signed-out visitors see the checklist with nothing ticked; tapping anything asks them to sign in.

- **Header card:** title, overall % (ring or bar per theme), "X of Y done. Z to go.", and stat tiles defined by the game (`stats` in the data).
- **Jump to section:** a row of section tabs showing each section's progress, with a mark when complete.
- **Search in game:** finds entries and trackables by name; results jump to and highlight the entry. Spoiler entries match only if revealed or complete.
- **Reveal all spoilers:** a per-game switch, remembered per user (localStorage is fine for v1).
- **Sections** in game order, each with title, label, progress, and a "complete" badge that **does not change the layout when it appears** (reserve its space).
- **Entries** rendered by the section's layout (`rows`, `cards`, `gallery`) or the game's skin.
- **Ticking:**
  - `check`: tap toggles.
  - `pips`: tap a pip toggles that pip.
  - `meter`: tap the Nth icon sets the value to N; tapping the current value again lowers it by one.
  - Every tick is optimistic; failures roll back with a toast.
- **Spoilers:** spoiler entries are blurred (name and image) until tapped, revealed, or complete.

### Profile — `/u/[ign]`

Public. Shows, in an order the owner chooses:

- **Header:** avatar, display name, IGN, bio, follower and following counts (linking to the lists), a Follow button (signed-in, not yourself).
- **Showcase:** up to 12 pinned completed entries or sections, with icons/art.
- **Per-game progress:** each started game with % and a link to that player's checklist view (read-only for visitors).
- **Top 8:** up to 8 chosen players, Friendster-style, with avatars and IGNs.
- **Recent activity:** the player's 20 most recent completions.

Followers / following lists: `/u/[ign]/followers`, `/u/[ign]/following`.

*Phase 0.5 (Jan, 2026-12-03; see `docs/decisions/2026-12-03-public-profiles-scope.md`):* header (avatar, display name, IGN, bio), showcase and per-game progress only; counts, Follow, Top 8 and activity come in 0.6. **The showcase shows achievements, not single items** (`docs/decisions/2026-12-03-profile-achievements.md`): hand-picked per game (a specific thing done, a count reached, a late area reached, the game finished or at 100%), tiered bronze to platinum (only gold and platinum show since 2026-12-17), worked out from progress. Up to 4 featured platinums in a full-width hero carousel in each game's look (never moves by itself), and a shelf of up to 32 gold achievements, each shown as its custom card (since 2026-12-17, `docs/decisions/2026-12-17-gold-card-shelf.md`). Games are fill-up boxes in each game's colours. No dates until 0.6. Another player's checklist is `/u/[ign]/games/[slug]` (read-only, also for games they haven't started); spoilers stay blurred unless the **viewer** completed or revealed them. Avatar: Google photo (refreshed each sign-in) or initials if the player chooses. Your own profile shows "Edit profile".

*Shipped in step 2 (2026-12-03):* `/u/[ign]` with the header (avatar, display name, IGN, and totals: games started, at 100%, things done), Games as fill-up boxes (furthest along first) and About (bio, "Playing since"), in the default look; and `/u/[ign]/games/[slug]`, read-only, with a "Viewing …" bar. Opening your own read-only list takes you to `/games/[slug]`. "My profile" is in the avatar menu. Code: `app/(public)/u/`, `components/profile/`, `lib/profiles/`.

### Settings — `/settings/profile`

- Display name, IGN, bio
- **Profile theme** (all structured options, validated with Zod, never raw CSS/HTML):
  - `preset`: one of the pickable looks (Default and Yoshi since 2026-12-08)
  - `sectionOrder`: order of showcase, games, top 8, activity, bio
- **Showcase:** pick from completed items, drag to reorder (max 12)
- **Top 8:** search players, add, reorder (max 8)

*Phase 0.5 (Jan, 2026-12-03):* the 6 presets are profile versions of the site's looks (default, SMW, Yoshi, Stellar Blade, Elden Ring, FF7 Remake). An accent that fails contrast is refused with a message, never silently changed. Section order covers bio, showcase and games until 0.6 adds the rest. Showcase and section order reorder by drag and drop (`@dnd-kit`, touch and keyboard). The showcase has two zones, "Featured (up to 4)" and "Shelf", filled from your earned achievements; until you choose, your best achievement is featured and the next 11 sit on the shelf. A live preview updates before Save. IGN changes: once per 30 days, no redirect, old IGN free at once. "Use initials instead of my photo" option. Top 8 is phase 0.6.

*Simpler look (Jan, 2026-12-08):* players had too much control. The accent colour, background and display font pickers are gone, and only two looks are offered: Default and Yoshi's Crafted World. The other four stay in the code, hidden. Section order stays. See `docs/decisions/2026-12-08-simpler-profile-look.md`; the step 5 notes below describe what was built before.

*Shipped in step 3 (2026-12-03):* `/settings/profile` in the profile's default look: a Profile panel (display name; IGN, shown as `/u/…`, read-only with the next allowed date while locked; bio with a character count) and a Photo panel (the switch, with a preview of your avatar), one "Save changes" button and a "Saved." message. A change in capitals only counts as an IGN change (Jan). The database enforces the 30-day rule. Reached from "Settings" in the avatar menu and "Edit profile" on your own profile; signed-out visitors go to `/login` and come back. Code: `app/(account)/settings/profile/`, `components/settings/`, `lib/profiles/ign-change.ts`.

*Step 5, preset (#25):* a "Look" panel in settings (its own Save) picks the profile's preset; the public profile, and the site header on it, take that look for every visitor. Presets: Default and Super Mario World (#25), Yoshi's Crafted World, Stellar Blade, Elden Ring and FF7 Remake (#26). Stored in `profiles.theme`; an unknown stored value shows the default. Settings itself stays in the default look. Code: `lib/profiles/theme.ts`, `components/settings/ProfileLookEditor.tsx`, `PROFILE_PRESET_TOKENS` in `lib/themes/tokens.ts`; see `docs/themes.md`, "Profile presets". *Live preview (#27):* under the choices, the player's profile as visitors see it (saved name, bio, showcase and games; spoilers hidden), in the chosen look before Save; leaving without saving changes nothing. *Accent colour (#28):* a colour picker and hex field ("Use the look's own" clears it). An accent that's too faint against the look's cards (under 3:1) is refused with the reason, never adjusted, including when switching to a look the current accent fails on; text on the accent is black or white, whichever reads better. *Background (#29):* Look's own, Plain, Dots, Grid, Stripes or Stars, as small tiles in the chosen look; always in the look's own faint pattern colour, behind the page only. *Display font (#30):* Look's own, Rounded, Grotesk, Serif, Tech or Pixel, for the name and section titles only; body text and numbers keep the look's own. *Section order (#31):* Showcase, Games and About under the hero, in the player's order (default: Showcase, Games, About); reordered by dragging a handle (mouse, touch, or keyboard) or with up and down buttons; the preview follows before Save. *Paper looks (Jan, 2026-12-17):* the pickable looks are Big type (the default), Player card and Sticker sheet (`docs/decisions/2026-12-17-paper-profile-looks.md`); Yoshi is hidden like the other game looks. About and "Playing since" are gone: the bio sits under the name, and Showcase and Games are the only sections to order.

## Safety

- **Reserved IGNs:** `admin`, `administrator`, `polymaths`, `support`, `help`, `mod`, `moderator`, `staff`, `system`, `root`, `api`, `settings`, `login`, `u`, `games` and similar. List in `lib/safety/reserved-igns.ts`.
- **Profanity filter** on IGN, display name and bio (package chosen in phase 0.7).
- **Rate limits** on follows, profile updates and progress writes (see data-model).
- All user text rendered as plain text.

## Phases

See the table in `CLAUDE.md`. Each phase ends with: tests passing, PR preview checked on a phone-sized screen and desktop, `CLAUDE.md` build state updated.

## Out of scope for v1

- Games other than the five listed
- Comments, testimonials, messaging
- Image uploads (avatars come from Google/Discord)
- Private profiles or hidden activity
- Admin screens for game data
- Reporting profiles
- A mobile app
- Monetization of any kind (see Vercel Hobby terms in CLAUDE.md)
