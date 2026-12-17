# Paper profile looks: Big type, Player card, Sticker sheet

**Date:** 2026-12-17
**Decided by:** Jan

## Context

Jan didn't like the Default profile: the grey band and boxed header card, the boxed totals, the light blue platinum shelf plates, and the About section with "Playing since". He pointed at verdiqt.app as a site whose design to learn from (not copy). Three directions were drawn in `docs/design/profile-default-options.html` (screenshots `profile-default-<a|b|c>-desktop.png` / `-phone.png`); Jan liked all three.

What we took from verdiqt.app: a cool paper ground with a faint dot grid instead of boxes; one chunky display face at a big size against small plain text; one hot colour plus one cool partner (our logo red and cobalt); a handwritten note with a drawn arrow as the human voice; things that look like objects (thick edges, die-cut stickers, a tilted ribbon).

## Decision

- **Big type (B) is the default look** (stored name `default`, unchanged). **Player card (A, `card`) and Sticker sheet (C, `stickers`)** are new pickable looks. `PICKABLE_PRESETS` is these three.
- **Yoshi is hidden**, like the other game looks: tokens and CSS stay, a profile saved with it reads as Big type, and it comes back by adding it to `PICKABLE_PRESETS`. Seed `momo_tanuki` moved to Sticker sheet; `sam_ito` shows Player card.
- **About is removed** as a section, with "Playing since". The bio sits under the name in the header. `PROFILE_SECTIONS` is showcase, games; a stored `bio` in `sectionOrder` is dropped on read, and saving refuses it.
- **One markup, three CSS looks.** The settings preview switches looks by changing `data-preset` on the same server-rendered profile, so the three looks are CSS over shared markup (`app/profile-looks.css`, `data-pf` hooks), as Yoshi was.
- The handwritten note names the game at 100% ("that one is Super Mario World!"; with several, "<first> and N more!"); none at 100%, no note. Decoration: hidden from screen readers.
- Fonts (next/font, not preloaded): Onest (text), Bricolage Grotesque (Big type), Tektur (Player card, Sticker sheet), Gochi Hand (the note).

## Consequences

- The light blue tier plates are gone from the three looks: Big type shows the shelf as a ruled list, Player card as tilted stickers, Sticker sheet as tiles. `TIER_CARDS` still give the tier word colours.
- Nothing is deleted from storage: stored Yoshi, game looks, old accent / background / font keys and old orders with About all still read safely.
