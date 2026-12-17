# Donkey Kong Bananza

| Field | Value |
| ----- | ----- |
| Slug / prefix | `donkey-kong-bananza` / `dkb-` |
| Publisher | Nintendo |
| Platforms | Nintendo Switch 2 |
| Theme | `nintendo` |
| Skin | none |
| Imported | 2026-12-08, with /dev/import (not yet reviewed by Jan) |

## Scope

- Existing checklist edition and DLC scope as supplied; not independently reconciled

## Counts

Data: `data/games/donkey-kong-bananza/index.ts`. 278 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| Ingot Isle Cave-In (Base Game) | `cards` | 1 | 1 | none |
| Lagoon Layer (Base Game) | `cards` | 4 | 13 | none |
| Hilltop Layer (Base Game) | `cards` | 2 | 31 | none |
| Canyon Layer (Base Game) | `cards` | 4 | 13 | none |
| The Divide (Base Game) | `cards` | 1 | 1 | none |
| Freezer Layer (Base Game) | `cards` | 4 | 13 | none |
| Forest Layer (Base Game) | `cards` | 4 | 13 | none |
| The Junction (Base Game) | `cards` | 1 | 1 | none |
| Resort Layer (Base Game) | `cards` | 2 | 31 | none |
| Tempest Layer (Base Game) | `cards` | 4 | 13 | none |
| Landfill Layer (Base Game) | `cards` | 2 | 31 | none |
| Racing Layer (Base Game) | `cards` | 1 | 1 | none |
| Radiance Layer (Base Game) | `cards` | 4 | 13 | none |
| Groove Layer (Base Game) | `cards` | 2 | 31 | whole section |
| Feast Layer (Base Game) | `cards` | 4 | 13 | whole section |
| Forbidden Layer (Base Game) | `cards` | 2 | 31 | whole section |
| Planet Core (Base Game) | `cards` | 4 | 13 | whole section |
| Postgame (After the credits) | `cards` | 2 | 2 | whole section |
| DLC: DK Island (DK Island & Emerald Rush) | `cards` | 3 | 10 | none |
| DLC: Emerald Rush (DK Island & Emerald Rush) | `cards` | 3 | 3 | none |

## Sources

- [Nintendo Support — What DLC is Available? (Donkey Kong Bananza)](https://en-americas-support.nintendo.com/app/answers/detail/a_id/68624/): DK Island and Emerald Rush scope and access
- [Super Mario Wiki — Donkey Kong Bananza](https://www.mariowiki.com/DKB): Layer names and base-game collectible context
- [Donkey Kong Bananza Wiki — Layer List and Maps](https://bananza.mtwildwood.net/en-gb/layers/): Layer names and collectible totals reference
- [Donkey Kong Bananza Wiki — Fossils](https://bananza.mtwildwood.net/en-gb/fossils/): Fossil and outfit reference

## Single-source items

None listed.

## Open questions

1. Schema migration only. Completeness, factual accuracy, platform availability and spoiler coverage were not re-researched; existing entries retained.
2. Some invalid IDs or trackable ranges required migration; consult ID/change report before migrating saved progress.
3. Original research bibliography unavailable; sources added during repair support the game scope and collection categories, not every legacy entry.
4. Gem totals differ by whether individual bananas or mission rewards are counted. Existing counts retained pending reconciliation.

## Achievements

Hand-picked profile achievements in `data/games/donkey-kong-bananza/achievements.ts`. Golds re-picked 2026-12-17; not yet reviewed by Jan. Silver and bronze are hidden (`docs/decisions/2026-12-17-gold-and-platinum-only.md`).

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Checklist complete | platinum | The whole game at 100% |
| Every Banandium Gem mission | gold | All 777, on every layer |
| Every fossil | gold | All 696, on every layer |
| 1,000 bananas | gold | The counter at 1,000 |
| Emerald Rush legend | gold | 2,000 rating points |
| Every elder's rehearsal | gold | Post-game challenge |
| Every Banandiumtone puzzle | gold | All 8 on DK Island |
| Check milestone | silver | At least 27 of { entryKind: "check" } (ladder "check") |
| Explore Ingot Isle Cave-In | bronze | A tick in Ingot Isle Cave-In |
| Explore Lagoon Layer | bronze | A tick in Lagoon Layer |
| Explore Hilltop Layer | bronze | A tick in Hilltop Layer |
| Explore Canyon Layer | bronze | A tick in Canyon Layer |
| Explore The Divide | bronze | A tick in The Divide |
