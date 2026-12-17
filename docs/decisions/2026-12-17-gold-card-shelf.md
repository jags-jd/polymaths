# The shelf is gold cards, chosen by the player

**Date:** 2026-12-17 · **Decided by:** Jan

## Context

Gold achievements with a custom card showed in an automatic card row (`2026-12-14-gold-achievement-cards.md`), and players couldn't choose them. Everything else sat on a 12-place shelf of tier plates. Jan wants to choose which gold trophies go on the profile, and has more room for them. Jan is adding a card for every gold achievement.

## Decision

- **Featured is platinum only**, up to 4 (the hero carousel). Golds can't be featured.
- **The shelf is gold only**, up to **32**, separate from Featured. Players pick golds from "Your achievements" in settings, by drag and drop or the + button, in their own order.
- **A gold shows only once it has a card**, as its whole card: the look the card row had. A gold without a card isn't offered in settings and isn't shown on the profile, so there are no tier plates any more.
- **The card row is gone.** Card golds no longer appear by themselves.
- **Default** (nothing chosen): the player's first platinum is featured, and every earned gold with a card is on the shelf (game order, then the game's own order), up to 32.
- **The tier decides the part**, not the saved `featured` flag: an old saved gold-featured row shows on the shelf (if it has a card), and an old platinum shelf row shows in Featured.
- The `showcase` table now allows positions 1–36 (4 + 32): migration `20261217120000_showcase_shelf_32.sql`.

Rules: `showcasePart`, `resolveShowcase`, `earnedForShowcase` and `checkShowcaseChoice` in `lib/profiles/showcase.ts` (`FEATURED_MAX`, `SHELF_MAX`).

## Consequences

- A player who saved a showcase before this change keeps their platinums, but loses the automatic card row and any gold without a card. They pick their golds again in settings. "Use my best automatically" brings back the default.
- A gold appears on profiles (and in settings) only after its card is added with `/dev/cards`. Until every gold has one, some earned golds show nowhere.
- Supersedes the card row in `2026-12-14-gold-achievement-cards.md` and the shelf of tier plates (2026-12-08). The paper looks no longer restyle the shelf: the cards look the same on every look.
