# Clean white default look

**Date:** 2026-12-08
**Decided by:** Jan

## Decision

- The `default` theme is now **clean white**: white page and cards, `#F5F5F4` fills, `#E7E5E2` hairlines (the site header's), near-black text, and **one ink accent (`#18181B`) for every game**. Inter and Space Grotesk as before.
- **Stellar Blade, FF7 Remake Intergrade and Donkey Kong Bananza** use it. They lose their own looks (Stellar Blade's coral on plum-black, FF7R's `square` checklist, Donkey Kong Bananza's `nintendo` red).
- **New games use `default`, with no accent or overrides, unless Jan asks for a game's own look.** `docs/adding-a-game.md` and `docs/game-import-format.md` say so, and the import tool warns when a game JSON picks another theme or an accent.
- The **profile Default look and settings** are white as well (`data-tone="light"`, so achievement tiers sit on discs).
- Unchanged: Super Mario World (skin), Yoshi's Crafted World (`nintendo`), Elden Ring (`souls`), every other profile preset, the profile game boxes (`PROFILE_BOXES`) and featured achievement cards, which keep each game's colours.

## Consequences

- The `stellar` profile preset keeps its look: it's built on `DARK_DEFAULT` (the old dark default) plus `STELLAR_PALETTE`. `square` stays as a profile preset.
- A player's custom accent on the Default look is measured against the white cards now. A pale one that passed on dark (e.g. mint) fails, so their profile shows the ink accent. It stays stored, and **settings says so** (Jan, 2026-12-08): the Look panel names the colour and why it's refused, and offers "Keep it on …" for every look it still passes on, "Pick a darker colour", or Save look for the look's own (which clears it). Never adjusted (#28). `refusedAccent` in `lib/profiles/theme.ts`, `MyProfile.refusedAccent`, `RefusedAccentNotice` in `ProfileLookEditor`.
- Settings error text is `#B42318` (the old `#FF8F85` was made for the dark page).
