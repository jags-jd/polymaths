# Pikmin 3 Deluxe

| Field | Value |
| ----- | ----- |
| Slug / prefix | `pikmin-3-deluxe` / `p3d-` |
| Publisher | Nintendo |
| Platforms | Switch |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-17, with /dev/import (not yet reviewed by Jan) |

## Scope

- Nintendo Switch base release of Pikmin 3 Deluxe, including the missions bundled on Switch.

## Counts

Data: `data/games/pikmin-3-deluxe/index.ts`. 465 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| Story areas | `cards` | 5 | 11 | 1 |
| Fruit | `rows` | 66 | 66 | 8 |
| Gear | `rows` | 4 | 4 | none |
| Exploration Notes | `rows` | 120 | 120 | 29 |
| Piklopedia | `rows` | 55 | 55 | 8 |
| Side Stories | `cards` | 14 | 28 | 10 |
| Mission Mode | `cards` | 36 | 108 | 6 |
| Bingo Battle | `cards` | 12 | 36 | none |
| In-game badges | `rows` | 33 | 33 | none |
| Story endings | `rows` | 4 | 4 | whole section |

## Sources

- [Nintendo · Gameplay](https://pikmin3.nintendo.com/gameplay/): Deluxe edition, included stages and multiplayer modes.
- [Nintendo · Pikmin 3 Deluxe](https://www.nintendo.com/us/store/products/pikmin-3-deluxe-switch/): Edition, publisher and cover reference.
- [Prima Games · Collectables](https://primagames.com/eguides/pikmin-3-eguide/essentials/collectables/collectables): Individual fruit landmarks and gear locations, checked against Deluxe area and fruit lists.
- [Pikipedia · Fruit](https://www.pikminwiki.com/Fruit): Fruit types, copy totals and areas.
- [Deluxe Wiki · Areas](https://pikmin.mtwildwood.net/3/areas/): Regional structure and story bosses.
- [Pikipedia · Gear](https://www.pikminwiki.com/Spacesuit_upgrades): Dodge Whistle and suit upgrades.
- [Pikipedia · Data files](https://www.pikminwiki.com/Data_files): File categories and edition differences.
- [Deluxe Wiki · Exploration Notes](https://pikmin.mtwildwood.net/3/notes/): 120 individual menu entries and names.
- [Deluxe Wiki · Piklopedia](https://pikmin.mtwildwood.net/3/piklopedia/): Numbered catalogue order.
- [Pikipedia · Piklopedia](https://www.pikminwiki.com/Piklopedia_(Pikmin_3_Deluxe)): Species registration triggers and example habitats.
- [Pikipedia · Side Stories](https://www.pikminwiki.com/Olimar%27s_Assignment): Story day names and objectives.
- [Deluxe Wiki · Side Stories](https://pikmin.mtwildwood.net/3/side-stories/): Side Story lineup.
- [Deluxe Wiki · Mission Mode](https://pikmin.mtwildwood.net/3/missions/): Stage names by mission type.
- [Pikipedia · Mission Mode](https://www.pikminwiki.com/Mission_Mode): Mission categories and stage totals.
- [Deluxe Wiki · Bingo Battle](https://pikmin.mtwildwood.net/3/bingo/): Stage names and layouts.
- [Pikipedia · Completion](https://www.pikminwiki.com/Completion): Bingo layout unlocks, medal records, four ending variants and completion targets.
- [Pikipedia · Deluxe badges](https://www.pikminwiki.com/Badge_(Pikmin_3_Deluxe)): Names and unlock requirements of all 50 in-game badges.
- [Nintendo Everything · Deluxe completion guide](https://nintendoeverything.com/pikmin-3-deluxe-100-completion/): Cross-check of the badge list, story bosses and campaign collectibles.
- [JHawk4 · Reasonable Ending run](https://www.youtube.com/watch?v=Iul7KZtu8OE): Fruit ranges for the four supply endings.

## Single-source items

- Individual fruit landmarks follow Prima's Collectables table. The three Juicy Gaggles in the same Twilight River cave have local copy numbers.
- Special registration triggers for individual species follow Pikipedia’s Deluxe Piklopedia table.

## Open questions

1. The Piklopedia reference lists species in catalogue order. Pikipedia reports that a player’s own menu follows discovery order.
2. Pikipedia’s Fruit overview lists 20 fruits for Fruitful Endeavor, while its badge table transcribes the in-game target as 10. The checklist follows the badge description; the alternate target is omitted.

## Import changes

Changed from the supplied JSON on 2026-12-17 (no IDs or names changed):

- The 17 automatic goals had no `unit` word, so one was added to each ("fruit", "bosses", "missions"…).
- In-game badges and goals were reordered so each group sits together.
- Badges, endings and Piklopedia rows repeat what to do in their note: list rows show the note, not the tick label.
- Known gap: spoiler goals and single spoiler ticks (boss names in Story areas) are marked in the data, but the shared layouts don't hide them yet.

## Achievements

Hand-picked profile achievements in `data/games/pikmin-3-deluxe/achievements.ts`. Not yet reviewed by Jan.

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Expedition complete | platinum | The whole game at 100% |
| Ultra-Spicy clear | gold | "Pikmin Master" done |
| Every fruit recovered | gold | "Fruit Ballad" done |
| Complete exploration archive | gold | "Hocotatian Hound" done |
| Piklopedia complete | silver | "Xenobiologist" done |
| All Bingo Battle stages played | silver | "Bingo Fiend" done |
| Field photographer | bronze | "Shutterbug" done |
| First expedition day | bronze | "New Horizons" done |
