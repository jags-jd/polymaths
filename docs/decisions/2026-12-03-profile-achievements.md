# Profile showcase: achievements, a featured carousel and fill-up game boxes

**Date:** 2026-12-03
**Status:** Accepted (Jan)
**Supersedes:** the **Showcase** part of `2026-12-03-public-profiles-scope.md` (everything else there stands)

## Context
The first profile mockup let players pin any completed entry, section or game, shown as identical art tiles. Jan didn't like how the showcase and games sections looked, and pointed out that only things worth bragging about belong on a profile: a late-game boss, a number of bosses, reaching a certain world, a number of armor sets, finishing the game. Layout options were demoed in `docs/design/profile-options.html`, and the rules were settled in a grilling session the same day.

## Decision
The showcase shows **achievements**: brag-worthy milestones hand-picked per game in its data file and worked out from progress. It's laid out as a **trophy case** (a full-width featured hero carousel with a shelf below). The games section uses **fill-up boxes**.

**What an achievement is**
- Each game's data gets an `achievements` list, hand-picked (about 10–20 per game) and reviewed by Jan in that game's PR. Achievement IDs are permanent, like item IDs.
- Exactly four kinds:
  1. **A specific thing done**: "Felled Malenia, Blade of Miquella"
  2. **A count reached**: "100 bosses felled", "50 armor sets"
  3. **An area reached**: "Reached Star World". "Reached" means at least one tick in that area. Only late or secret areas get one.
  4. **The game finished**: the story (credits) and, separately, 100%.
- Achievements are **derived from progress, never saved**, using the same filters as stats and automatic goals. No new trackable kind.
- **Tiers:** bronze, silver, gold, platinum. Platinum is only for 100% of a game. *(Widened 2026-12-07: see Update below.)*
- **Ladders:** count achievements come in steps (for example 25 / 50 / 100 / all bosses); the profile shows only the highest step earned in each ladder.
- **Losing one:** if progress drops below it, it disappears (worked out live) and comes back when earned again; the player's chosen order is kept.
- **Spoilers:** an achievement is a spoiler when what it points at is a spoiler, and stays hidden ("Spoiler · Gold · Elden Ring · tap to reveal") for viewers who haven't completed or revealed it.
- **No dates in 0.5.** We don't know when a derived achievement was earned; dates come with activity events in 0.6.

**Showcase layout (trophy case, Showcase A)**
- Up to **12** achievements in total, chosen by the player; up to **4** of them are **featured**.
- Featured achievements are a **full-width hero** at the top of the showcase, **one at a time**. With 2–4 featured it becomes a **carousel**: arrows, dots, a "2 / 4" count, swipe on phones, arrow keys. **It never moves by itself.** Built with CSS scroll-snap and buttons, no carousel package (for now).
- Each featured card uses **its game's look** (Elden Ring gold and Cinzel, Super Mario World red and pixel font, and so on), whatever the profile preset. The shelf trophies use the profile's preset, with a tier-coloured badge and frame.
- The shelf sits below the hero: 4 across on desktop, 2 on phones.
- **Settings:** two drag-and-drop zones, "Featured (up to 4)" and "Shelf" (`@dnd-kit`, already approved). Until the player chooses, the profile features their single best achievement (highest tier, then hardest) with the next 11 on the shelf.
- A featured card shows the tier, the name and why it counts ("Elden Ring · late-game boss").

**Games layout (fill-up boxes, Games C)**
- One box per started game, in the game's colours, filling from the bottom like a meter, with a big % and "341 of 550". Finished games get a crown. 4 across on desktop, 2 on phones. Each box links to `/u/[ign]/games/[slug]`.

## Update (Jan, 2026-12-07): platinum

Reviewing the lists, Jan widened platinum, for every game:

- **100%** stays platinum.
- **The game's own platinum trophy** (its PlayStation/Steam trophy list complete) is platinum, not gold, in games whose data tracks it (Stellar Blade, FF7 Remake Intergrade): a `done` on a trophy check (icon `trophy`).
- **In games without a platinum trophy**, earning **every Polymaths achievement** for that game is platinum instead: a fifth condition, `{ all: true }`, which needs every other live achievement that isn't platinum. One per game at most, never a spoiler.

`data:validate` checks that a platinum `done` points at a trophy check, and that `all` only appears in games without a platinum trophy achievement.

## Update (Jan, 2026-12-17): only gold and platinum show

Bronze and silver are hidden everywhere, and `all` needs every gold only. See `2026-12-17-gold-and-platinum-only.md`.

## Consequences
- New game data: `achievements` per game, validated by Zod and `data:validate` (filters must match something; IDs unique and permanent). Each game needs an achievements pass, reviewed by Jan.
- The `showcase` table stores achievement IDs, not entry/section/game targets, plus which are featured.
- Anything that shows achievements must use the shared derivation (like `isGoalDone`), never read rows directly.
- "Late-game" and tiers are judgement calls, not facts: they don't need citations, but the entries and counts they point at still come from the cited game data.
- Showcase C's dates and "how far past the mark" bars become possible once 0.6 records when things were completed.

## Alternatives considered
- **Pin any completed entry, section or game** (the first mockup): too much noise; "Found a can" next to a late boss waters the brag down.
- **Automatic rules** ("every boss is an achievement"): can't tell a tutorial boss from Malenia.
- **Medal wall** (Showcase B) and **achievement list** (Showcase C): demoed; Jan chose the trophy case.
- **Featured row of 1–4 side-by-side cards:** Jan wanted one full-width hero at a time instead.
- **Featured card beside the shelf:** Jan wanted the hero full width.
- **Compact rows** (Games A) and **progress rings** (Games B): demoed; Jan chose fill-up boxes.
- **Autoplay:** fails accessibility without a pause button and makes cards hard to read.
