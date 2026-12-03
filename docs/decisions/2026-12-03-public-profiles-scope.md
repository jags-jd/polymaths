# Public profiles: scope for phase 0.5

**Date:** 2026-12-03
**Status:** Accepted (Jan). The **Showcase** part is superseded by `2026-12-03-profile-achievements.md`.
**Amends:** `docs/spec.md` (Profile and Settings sections), `docs/data-model.md` (`showcase`, `profiles`)

## Context
The spec's profile page mixes phase 0.5 work (header, showcase, per-game progress, themes) with phase 0.6 work (follows, Top 8, activity). Several details were open: how other players' checklists are viewed, what can be pinned, how pins are ordered, what the 6 presets are, and how much theming to build. Jan settled them in a grilling session on 2026-12-03.

## Decision
Phase 0.5 builds the profile header (avatar, display name, IGN, bio), the showcase, per-game progress, a read-only checklist view of other players, the settings page and profile themes. Every social piece waits for 0.6.

**Scope**
- No follower/following counts, Follow button, Top 8 or recent activity in 0.5, not even as placeholders. They arrive together in 0.6.
- Profanity filter and rate limits stay in 0.7. Until then: length and format rules, the reserved-IGN list, plain-text rendering.
- Link previews are a plain title and description ("Kiko on Polymaths"); no generated image.

**Profile and read-only checklist**
- Another player's checklist lives at `/u/[ign]/games/[slug]`: the same layouts and skins with ticking off, and a "Viewing Kiko's progress" bar.
- It opens for games the player hasn't started too (0%, with a "hasn't started this game" note), not a 404.
- Spoilers there and in the showcase stay blurred unless the **viewer** has completed or revealed them; the owner's progress never unblurs them.
- The profile lists only games the player has started.
- The avatar menu gets "My profile" and "Settings"; your own profile shows "Edit profile".

**Avatar**
- The Google photo is shown, with initials as the fallback. Settings has "Use initials instead of my photo", which always wins.
- `avatar_url` is refreshed on every sign-in.

**IGN changes**
- Allowed from settings at most once every 30 days (new column `ign_changed_at`).
- The old IGN stops working at once (no redirect) and is free for anyone to take.

**Showcase** *(superseded by `2026-12-03-profile-achievements.md`: the showcase now shows achievements)*
- Up to 12 pins. A pin is an **entry, a section, or a whole game at 100%** (`target_type` gains `'game'`). Nothing finer than an entry.
- A pin that is no longer complete stays saved but is hidden on the profile until it's complete again; settings marks it "no longer complete".
- Pins are added only from `/settings/profile` (a searchable picker of completed entries, sections and games), not from the checklist pages.
- Order by **drag and drop** with `@dnd-kit/core` + `@dnd-kit/sortable` (approved; check current versions before installing). Touch and keyboard must both work.

**Profile themes**
- All five settings: preset, accent colour, background pattern (about 4), display font (about 4), section order.
- The 6 presets are profile versions of the site's existing looks: neutral default, Super Mario World, Yoshi's Crafted World, Stellar Blade, Elden Ring, FF7 Remake.
- An accent colour that fails contrast against the preset is refused with a clear message; it is never changed silently.
- Section order covers bio, showcase and games in 0.5. Zod fills in missing sections at the end, so 0.6 can add Top 8 and activity without breaking saved orders. Section order is dragged with the same library.
- Settings has a live preview that updates before Save.
- Visual details (showcase tile, patterns, fonts, how each preset looks) are decided when Jan reviews the mockup.

**Steps** (one PR each, into `main`)
1. Profile mockup in `docs/design/` (desktop + phone, at least two presets), approved before any profile code
2. Profile page + read-only checklist view + local seed data (5 fake players)
3. Settings: display name, bio, IGN change, photo option
4. Showcase: picker, drag order, pins on the profile
5. Profile themes: presets, accent, background, font, section order, live preview

## Consequences
- Two new npm dependencies (`@dnd-kit/core`, `@dnd-kit/sortable`).
- New migrations: `showcase` (with `'game'` targets), `profiles.ign_changed_at`, and a photo preference. *Step 3 (Jan, 2026-12-03):* the photo preference is its own column, `profiles.use_initials`, not part of `theme`; the 30-day rule is a database trigger; a change in capitals only (kiko → Kiko) counts as a change.
- Anything that shows another player's progress must apply the viewer's spoiler state, not the owner's.
- The profile theme schema must tolerate sections it doesn't know yet (0.6).

## Alternatives considered
- **Placeholders for 0.6 sections:** dead UI for a whole phase; left out.
- **`/games/[slug]?u=ign` for other players' checklists:** muddles caching of the public game page.
- **Move up / move down buttons instead of drag:** no dependency, but Jan wants drag.
- **Pin button on the checklist pages:** would need to fit five layouts and the SMW skin; possible later polish.
- **Redirecting or holding old IGNs:** extra tables and edge cases for a site with one user.
- **Six newly designed presets:** more design work and no link to the games.
