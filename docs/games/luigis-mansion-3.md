# Luigi’s Mansion 3

| Field | Value |
| ----- | ----- |
| Slug / prefix | `luigis-mansion-3` / `lm3-` |
| Publisher | Nintendo |
| Platforms | Switch |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-17, with /dev/import (not yet reviewed by Jan) |

## Scope

- Nintendo Switch base game, including its original ScareScraper achievements. Paid Multiplayer Pack content is excluded.

## Counts

Data: `data/games/luigis-mansion-3/index.ts`. 181 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| The Last Resort | `cards` | 17 | 143 | 6 |
| Collection achievements | `rows` | 4 | 4 | none |
| Hotel achievements | `rows` | 17 | 17 | 11 |
| Battle achievements | `rows` | 7 | 7 | none |
| ScareScraper achievements | `rows` | 6 | 6 | none |
| Equipment rewards | `rows` | 3 | 3 | none |
| Ending rank | `rows` | 1 | 1 | whole section |

## Sources

- [Nintendo · Luigi’s Mansion 3](https://www.nintendo.com/us/store/products/luigis-mansion-3-switch/): Platform, publisher, game modes and separately sold Multiplayer Pack.
- [Super Mario Wiki · Luigi’s Mansion 3](https://www.mariowiki.com/Luigi%E2%80%99s_Mansion_3): Floor, boss and Boo roster, all four in-game achievement lists and equipment reward conditions.
- [Hold To Reset · Achievements list](https://holdtoreset.com/luigis-mansion-3-achievements-list/): Cross-check of the 23 Collection, 17 Hotel, seven Battle and six ScareScraper tasks in E. Gadd’s log.
- [Nintendo Life · Gem location maps for every floor](https://www.nintendolife.com/guides/luigis-mansion-3-all-gems-gem-location-maps-for-every-floor): Color, room names, mechanisms and return visits for all 102 individual gems.
- [GamingPH · All 102 gem locations](https://gamingph.com/2019/11/list-of-all-gem-locations-in-luigis-mansion-3/): Second floor-by-floor list of gem colors and puzzle locations.
- [Super Mario Guides · All 16 Boos](https://supermarioguides.com/guides/luigis-mansion-3/boos/): Collectible Boo floor assignments, vibration-based searches and Flashlight Type-B.
- [Super Luigi Bros. · Luigi’s Mansion 3](https://superluigibros.com/luigis-mansion-3/): Boo spellings, floor bosses and Morty’s optional capture.
- [Super Mario Guides · 100% completion checklist](https://supermarioguides.com/guides/luigis-mansion-3/100-percent-checklist/): Story milestones, both Polterkitty chases, the three Gallery rewards and the teammate requirement.
- [Super Mario Guides · Rank A and money collection](https://supermarioguides.com/guides/luigis-mansion-3/money-rank-a/): Ending balance for Rank A and distinction from the cumulative currency achievements.
- [iMore · How to get the Rank A ending](https://www.imore.com/how-do-you-get-rank-ending-luigis-mansion-3): Independent confirmation of the 70,000G Rank A threshold.

## Single-source items

- Nintendo Life supplies the precise English room labels and some of the puzzle cues. GamingPH also covers every gem but often describes the spot without a room name.

## Open questions

1. Guides vary in the spelling of several Boo names. The checklist uses Boolldog and Booccaneer, as listed by Super Luigi Bros. Alternative spellings are omitted. The floor assignments agree.
2. Guides use purple/violet and yellow/gold for the same two gem slots. Each floor lists these once as purple and yellow.
3. The two ending guides differ on the lower Rank B threshold. Only the independently confirmed Rank A target is tracked. Boo hiding objects can change, so the cards omit fixed spawn points.

## Import changes

Changed from the supplied JSON on 2026-12-17 (no IDs or names changed):

- None to the checklist. Known gap: spoiler goals (gems on 10F–15F) and single spoiler ticks (floor bosses) are marked in the data, but the shared layouts don't hide them yet.

## Achievements

Hand-picked profile achievements in `data/games/luigis-mansion-3/achievements.ts`. Not yet reviewed by Jan.

| Name | Tier | Condition |
| ---- | ---- | --------- |
| The Last Resort complete | platinum | The whole game at 100% |
| Golden Poltergust | gold | "Poltergust Type-G" done |
| All 102 gems | gold | "Collect all 102 hotel gems" done |
| Rank A hotel | gold | "Rank A" done |
| All 16 Boos | silver | "Capture all 16 hotel Boos" done |
| Rooftop showdown | silver | "15F · Master Suite" done |
| Ten floors cleared | silver | "Clear a 10-floor ScareScraper" done |
| Basement gem set | bronze | "Collect all gems in B1 · Basement" done |
| Gooigi unlocked | bronze | "5F · RIP Suites" done |
