# Super Mario Maker 2

| Field | Value |
| ----- | ----- |
| Slug / prefix | `super-mario-maker-2` / `smm2-` |
| Publisher | Nintendo |
| Platforms | Switch |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-17, with /dev/import (not yet reviewed by Jan) |

## Scope

- Nintendo Switch base game, offline Story Mode and its unlocks.

## Counts

Data: `data/games/super-mario-maker-2/index.ts`. 147 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| Numbered jobs | `rows` | 90 | 90 | 2 |
| Character jobs | `rows` | 30 | 30 | 6 |
| Construction milestones | `cards` | 2 | 11 | 1 |
| Course Maker power-ups | `rows` | 2 | 2 | 1 |
| Mii clothing | `rows` | 14 | 14 | 7 |

## Sources

- [Nintendo · Play](https://supermariomaker.nintendo.com/play/): Official Story Mode scope and castle objective.
- [Super Mario Wiki · Super Mario Maker 2](https://www.mariowiki.com/Super_Mario_Maker_2): Job order, clients, star ratings, first-clear payments and character rewards.
- [Shacknews · All jobs list](https://www.shacknews.com/article/112619/all-jobs-list-super-mario-maker-2-story-mode): Independent numbered and character course roster.
- [Super Mario Maker 2 Wiki · Story Mode Jobs](https://supermariomaker2.fandom.com/wiki/Story_Mode_Jobs): Job-screen transcriptions and special goal conditions.
- [Nintendo Life · Story Mode unlocks](https://www.nintendolife.com/guides/super-mario-maker-2-story-mode-how-to-unlock-items-characters-mii-outfits-and-more): Hidden job givers, castle and statue, Course Maker unlocks and Mario clear flags.
- [Nintendo Life · Mii outfits](https://www.nintendolife.com/guides/super-mario-maker-2-all-mii-outfit-unlocks-list): Story Mode clothing and conditions.
- [Super Mario Wiki · Mii outfits](https://www.mariowiki.com/List_of_Mii_outfits_in_Super_Mario_Maker_2): Individual headgear and clothing names and unlock methods.
- [Game of Guides · Purple Toad](https://video-game-guide-walkthrough.supersoluce.com/solution/super-mario-maker-2-guide-walkthrough/purple-toads-stages/): Three Purple Toad clear conditions and the Superball rewards.
- [Game of Guides · Construction crew](https://video-game-guide-walkthrough.supersoluce.com/solution/super-mario-maker-2-guide-walkthrough/red-green-and-blue-toads-stages/): Stone, Lakitu’s Cloud and Toad delivery objectives.
- [Super Mario Wiki · Yamamura](https://www.mariowiki.com/Yamamura): Locations for all three hidden requests.
- [Big Showdown on a Little Star](https://www.mariowiki.com/Big_Showdown_on_a_Little_Star): Course mechanics or access requirements.
- [Fly-By-Night Clown Car](https://www.mariowiki.com/Fly-By-Night_Clown_Car): Course mechanics or access requirements.
- [Boom Boom Rager](https://www.mariowiki.com/Boom_Boom_Rager): Course mechanics or access requirements.
- [Just a Normal, Everyday Castle](https://www.mariowiki.com/Just_a_Normal%2C_Everyday_Castle): Course mechanics or access requirements.
- [Coin Collecting on an Unmanned Airship](https://www.mariowiki.com/Coin_Collecting_on_an_Unmanned_Airship): Course mechanics or access requirements.
- [Summer Shootout](https://www.mariowiki.com/Summer_Shootout): Course mechanics or access requirements.
- [Meowser Showdown!](https://www.mariowiki.com/Meowser_Showdown!): Course mechanics or access requirements.
- [March of the Rookie Toads](https://www.mariowiki.com/March_of_the_Rookie_Toads): Course mechanics or access requirements.

## Single-source items

- The 1,000-coin installment size follows Nintendo Life’s Story Mode guide. Some special goal counts rely on the dedicated wiki’s job-screen transcription.

## Open questions

1. Some guides call the robot headgear Robot Head and the builder headgear Builder Mario Hat. The checklist follows the clothing catalogue names Robot Cap and Builder Hard Hat and omits the alias entries.

## Import changes

Changed from the supplied JSON on 2026-12-17 (no IDs or names changed):

- Jobs with a special goal and the Course Maker power-ups repeat it in their note: list rows show the note, not the tick label.

## Achievements

Hand-picked profile achievements in `data/games/super-mario-maker-2/achievements.ts`. Not yet reviewed by Jan.

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Story Mode complete | platinum | The whole game at 100% |
| All character jobs | gold | At least 30 of { entryKind: "character-job" } |
| Taskmaster’s full list | gold | At least 90 of { entryKind: "numbered-job" } |
| Builder Mario Statue complete | gold | "Builder Mario Statue" done |
| Castle restored | silver | "Peach’s Castle" done |
| Both Course Maker unlocks | silver | At least 2 of { entryKind: "course-part" } |
| Ten job clears | bronze | At least 10 of { entryKind: "numbered-job" } |
| First assignment | bronze | "#1 · A Downhill Battle" done |
