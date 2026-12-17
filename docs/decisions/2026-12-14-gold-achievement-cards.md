# Gold achievement cards

**Date:** 2026-12-14 · **Decided by:** Jan

> **Superseded in part (2026-12-17):** the card row is gone. Cards are now the shelf, and players choose which golds go there, up to 32. See `2026-12-17-gold-card-shelf.md`.

## Context

Jan made custom portrait trading cards (5 × 7) for some Super Mario World gold achievements and wants them on profiles. A card carries its own name and words, so it doesn't fit the shelf's short "tier plate" or the featured hero.

## Decision

- **Gold only.** Only gold achievements that aren't retired may have a card (`CARD_TIERS` in `lib/games/cards.ts`).
- **A card row of its own**, between the featured hero and the shelf: the whole card, 4 across on desktop, 2 on phones, up to 16.
- **Automatic.** Every earned achievement with a card shows there. It is never featured or on the shelf, doesn't take one of the 12 showcase places, and isn't offered in the settings editor. No database change.
- **The row only shows what is earned.** There are no placeholder or locked cards; with no earned card the row isn't there.
- **Spoilers** follow the usual rule: a card whose achievement is a spoiler for this viewer shows face down until revealed.
- **Content stays in the repo.** A card is an art.ts entry `"card-<achievement id>"` plus its image, added with the dev-only card tool `/dev/cards`, like covers and hero images.

## Consequences

- Giving an achievement a card moves it out of every player's chosen showcase into the card row; removing the card moves it back to the ordinary showcase (it reappears only if chosen again, or in the default).
- Cards are art: each one records its source, owner and license (art policy). Cards using official logos or sprites are `official-unlicensed` and must be replaced or licensed before going public.
