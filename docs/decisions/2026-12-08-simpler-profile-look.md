# Simpler profile look: two looks, no accent, background or font

**Date:** 2026-12-08
**Decided by:** Jan
**Replaces part of:** `2026-12-03-public-profiles-scope.md`, "Profile themes" (all five settings, six presets)

## Context

Phase 0.5 step 5 gave players five settings in the "Look" panel (`/settings/profile`): a look (six presets), an accent colour, a background pattern, a display font and the section order. Jan found that gave the player too much control.

## Decision

- **Players choose the look and the section order, nothing else.** The accent colour, background and display font settings are removed (UI, save schema, tokens code and tests).
- **Only two looks are offered:** Default and Yoshi's Crafted World (`PICKABLE_PRESETS` in `lib/profiles/theme.ts`). Super Mario World, Stellar Blade, Elden Ring and FF7 Remake are **hidden, not deleted**: their tokens and `in-data-[preset=…]` touches stay, so bringing one back is a one-line change.
- **Saved data is left alone.** A profile saved with a hidden look reads as Default. Stored `accentColor`, `background` and `font` keys are ignored on read and kept when the player saves again (`mergeProfileTheme` only replaces `preset` and `sectionOrder`). No migration, nothing wiped.
- **Seed:** `momo_tanuki` moves from SMW to Yoshi, so the seed shows both offered looks.
- **The Yoshi look is being redesigned.** Jan doesn't like it (in particular the red rule under the band). Three directions, all without the red line, are in `docs/design/profile-yoshi-options.html`: Cardboard craft, Soft picture book and Yoshi Egg. Jan picked **Cardboard craft**; it's built in a follow-up PR (`feature/yoshi-cardboard`).

## Consequences

- Settings is shorter: look, section order, live preview, Save.
- `profileTokens(preset)` takes only the preset. `PROFILE_PATTERNS`, `PROFILE_DISPLAY_FONTS`, `accentProblem`, `onAccentFor` and `refusedAccent` are gone; bringing any of them back means restoring them from git history (#28–#30, PRs #37–#39).
- Fonts the removed picker used are still loaded by `app/layout.tsx` (`preload: false`) because game themes use them.
