# The Legend of Zelda: Link's Awakening

| Field | Value |
| ----- | ----- |
| Slug / prefix | `the-legend-of-zelda-links-awakening` / `zla-` |
| Publisher | Nintendo |
| Platforms | Nintendo Switch |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-15, with /dev/import (not yet reviewed by Jan) |

## Before review

- Imported on 2026-12-15 from Jan's batch of fixed game JSONs (`polymaths-fixed-42`), then replaced the same day with the re-researched version (46 game-specific sources; Secret Seashells now 50, Trading Sequence 14). Not yet reviewed by Jan.
- Cover: the file pointed at Nintendo Australia's game page; the cover is still the low-res Wikipedia copy added on import (`official-unlicensed`). Its `PROFILE_BOXES` colour in `lib/themes/tokens.ts` is a placeholder choice.

## Scope

- The Legend of Zelda: Link's Awakening, Nintendo Switch remake (Grezzo/Nintendo, released 20 September 2019). Base game only; the game has no DLC. amiibo extras are optional and listed separately. Not the 1993 Game Boy original or the 1998 Link's Awakening DX, whose counts differ (12 heart pieces, 26 seashells).

## Counts

Data: `data/games/the-legend-of-zelda-links-awakening/index.ts`. 222 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| Story Dungeons (Main Adventure) | `rows` | 9 | 26 | 2 |
| Color Dungeon (Optional Dungeon) | `cards` | 1 | 4 | none |
| Island Exploration (Koholint Island) | `cards` | 3 | 19 | none |
| Pieces of Heart (32 Pieces) | `cards` | 16 | 32 | 1 |
| Secret Seashells (50 Seashells) | `cards` | 5 | 50 | 1 |
| Seashell Mansion (Seashell rewards) | `rows` | 1 | 4 | none |
| Trading Sequence (14 Items) | `rows` | 1 | 14 | none |
| Trendy Game Figurines (10 Figures) | `gallery` | 2 | 10 | 1 |
| Equipment & Upgrades (Permanent Upgrades) | `gallery` | 5 | 14 | 1 |
| Chamber Dungeons (Dampé's Shack) | `cards` | 3 | 43 | none |
| amiibo Extras (Optional amiibo Content) | `gallery` | 2 | 6 | none |

## Sources

- [Game8: List of All Dungeons (Link's Awakening Remake)](https://game8.co/games/Zelda-Links-Awakening): Story Dungeons and Color Dungeon: dungeon list and order
- [Zelda Dungeon Wiki: Instruments of the Sirens](https://zeldadungeon.net/wiki/Instruments_of_the_Sirens): Story Dungeons: instrument per dungeon
- [Zelda Dungeon Wiki: Stone Beak](https://zeldadungeon.net/wiki/Stone_Beak): Story Dungeons: a Stone Beak in every dungeon
- [Game8: Stone Beak (Link's Awakening Remake)](https://game8.co/games/Zelda-Links-Awakening/archives/271882): Story Dungeons: Stone Beaks in each dungeon (second source)
- [Zelda Dungeon Wiki: Shadow Nightmares](https://zeldadungeon.net/wiki/Dethl): Story Dungeons: Wind Fish's Egg final boss name
- [Zelda Wiki: Shadow Nightmares](https://zeldawiki.wiki/wiki/Shadow_Nightmares): Story Dungeons: final boss name (second source)
- [Zelda Dungeon Wiki: Color Dungeon](https://zeldadungeon.net/wiki/Color_Dungeon): Color Dungeon: entrance, Hardhit Beetle, Red/Blue Mail
- [Thonky: Color Dungeon (Link's Awakening)](https://www.thonky.com/zelda-links-awakening/color-dungeon): Color Dungeon: Stone Beak in the dungeon (Switch and DX)
- [Game8: Warp Point Locations (Link's Awakening Remake)](https://game8.co/games/LoZ_Links_Awakening/archives/272252): Island Exploration: 10 Warp Points
- [Zelda Wiki: Warp Point](https://zeldawiki.wiki/wiki/Warp_Zone): Island Exploration: original 4 plus 6 new Warp Points (second source)
- [Game8: All Great Fairy Locations (Link's Awakening Remake)](https://game8.co/games/LoZ_Links_Awakening/archives/272249): Island Exploration: 4 Great Fairy Fountains
- [Zelda Wiki (Fandom): Great Fairy Fountain](https://zelda.fandom.com/wiki/File:Great_Fairy_TWW.jpg): Island Exploration: four Faerie Springs on Koholint (second source)
- [Zelda Dungeon Wiki: Golden Leaf](https://zeldadungeon.net/wiki/Golden_Leaf): Island Exploration: 5 Golden Leaves
- [Shacknews: All Golden Leaves locations - Link's Awakening](https://www.shacknews.com/article/114081/all-golden-leaves-locations-links-awakening): Island Exploration: 5 Golden Leaves (second source)
- [Zelda Dungeon Wiki: Link's Awakening Heart Pieces (Switch)](https://zeldadungeon.net/wiki/Link's_Awakening_Heart_Pieces): Pieces of Heart: all 32 and the per-area split used here
- [Gamepressure: Link's Awakening Pieces of Heart](https://www.gamepressure.com/the-legend-of-zelda-links-awakening/pieces-of-heart/zacb50): Pieces of Heart: total of 32 (second source)
- [Zelda Wiki: Piece of Heart](https://zeldawiki.wiki/wiki/Heart_Pieces): Pieces of Heart total; Maximum Health goal (20 hearts)
- [Zelda Dungeon Wiki: Link's Awakening Secret Seashells (Switch)](https://www.zeldadungeon.net/wiki/Link%27s_Awakening_Secret_Seashells): Secret Seashells: all 50 and the #1-50 numbering
- [Thonky: Nintendo Switch Secret Seashells](https://thonky.com/zelda-links-awakening/nintendo-switch-secret-seashells): Secret Seashells: total of 50 (second source)
- [Gamepressure: Secret Seashells in Link's Awakening](https://www.gamepressure.com/the-legend-of-zelda-links-awakening/secret-seashells/zacb41): Seashell Mansion: rewards at 5, 15, 30, 40 and 50
- [Zelda Wiki: Secret Seashell](https://zeldawiki.wiki/wiki/Secret_Seashells): Seashell Mansion: 5-shell Piece of Heart and 50-shell reward (second source)
- [Zelda Dungeon Wiki: Link's Awakening Trading Sequence](https://zeldadungeon.net/wiki/Link's_Awakening_Trading_Sequence): Trading Sequence: 14 items in order; Boomerang Exchange and buy-back
- [Game8: Trading Sequence Guide (Link's Awakening Remake)](https://game8.co/games/LoZ_Links_Awakening/archives/270657): Trading Sequence: 14 trades (second source)
- [Digital Trends: Everything new in Link's Awakening](https://digitaltrends.com/gaming/everything-new-in-the-legend-of-zelda-links-awakening): Equipment: 3 Fairy Bottles; buying back the Boomerang trade item; 20 hearts
- [Zelda Wiki: Category:Figures](https://zeldawiki.wiki/wiki/Category:Figures): Trendy Game Figurines: the 10 figures
- [Magic Game World: Trendy Game Figurines](https://www.magicgameworld.com/?p=123644): Trendy Game Figurines: order and BowWow after the ending (second source)
- [Zelda Dungeon Wiki: Chamber Dungeon](https://zeldadungeon.net/wiki/Chamber_Dungeon): Chamber Dungeons: 24 challenges; +Bombs, +Hearts, +Wallmasters; Dampé Heart Pieces
- [Zelda Wiki (Fandom): Chamber Dungeon](https://zelda.fandom.com/wiki/Chamber_Dungeon): Chamber Dungeons: 24th challenge and per-challenge rewards (second source)
- [Zelda Dungeon Wiki: Chamber Stone](https://www.zeldadungeon.net/wiki/Chamber_Stone): Chamber Dungeons: 14 Chamber Stones; six +Effects including +Monsters and +Rupees
- [Zelda Wiki: Chamber Stone](https://zeldawiki.wiki/wiki/Chamber_Stone): Chamber Dungeons: 14 Chamber Stones (second source)
- [Twinfinite: Link's Awakening Secret Seashell locations](https://twinfinite.net/guides/zelda-links-awakening-secret-seashell-locations-how-to-get-seashell-sword/): Seashell Mansion 50-shell reward; +Rupees Effect
- [Thonky: Dampé's Chamber Dungeons](https://www.thonky.com/zelda-links-awakening/dampes-chamber-dungeons): amiibo Extras: the five amiibo chambers
- [Ladies Gamers: Link's Awakening amiibo Unlocks](https://ladiesgamers.com/links-awakening-amiibo-unlocks): amiibo Extras: the five amiibo chambers and Shadow Link (second source)
- [Nintendo: The Legend of Zelda: Link's Awakening amiibo features](https://nintendo.com/sg/hardware/amiibo/game/ar3na/index.html): amiibo Extras: +Shadow Link Effect from the Link (Link's Awakening) amiibo
- [Game8: Item Upgrades and Li'l Devil Locations](https://game8.co/games/LoZ_Links_Awakening/archives/272245): Equipment: capacity upgrades 40/60/60
- [Zelda Universe: Link's Awakening Equipment Upgrades](https://zeldauniverse.net/guides/links-awakening/sidequests/equipment-upgrades/): Equipment: capacity upgrades (second source)
- [Zelda Wiki: Template:LA Songs](https://zeldawiki.wiki/wiki/Template:LA_Songs): Equipment: the three Ocarina songs
- [Digital Trends: Link's Awakening Ocarina guide](https://uat4.www.digitaltrends.com/gaming/links-awakening-ocarina-guide-how-to-find-and-learn-all-songs): Equipment: three Ocarina songs (second source)
- [Zelda Wiki: Lure](https://zeldawiki.wiki/wiki/Lure): Equipment: the three fishing lures
- [Game8: Fishing Pond Mini-Game Guide](https://game8.co/games/LoZ_Links_Awakening/archives/270368): Equipment: lures (second source)
- [Game8: Hero Mode Guide and Rewards](https://game8.co/games/LoZ_Links_Awakening/archives/271657): Goals: Normal and Hero Mode
- [Game Rant: Link's Awakening secret ending](https://gamerant.com/the-legend-of-zelda-links-awakening-perfect-ending-secret-remake-switch/): Goals: deathless secret ending
- [Zelda Dungeon Wiki: Marin](https://zeldadungeon.net/wiki/Marin): Goals: deathless secret ending (second source)
- [Game8: Miscellaneous Items (Link's Awakening Remake)](https://game8.co/games/LoZ_Links_Awakening/archives/271891): Goals: Apple and Green Apple items
- [Nintendo Australia: The Legend of Zelda: Link's Awakening](https://nintendo.com/au/games/nintendo-switch/the-legend-of-zelda-links-awakening): Cover (standard edition packshot) and platform
- [Wikipedia: The Legend of Zelda: Link's Awakening (2019 video game)](https://en.wikipedia.org/wiki/The_Legend_of_Zelda:_Link%27s_Awakening_(2019_video_game)): Edition: developer, publisher, platform, release date

## Single-source items

- Pieces of Heart per-area split: follows Zelda Dungeon's area headings only (other guides use different area names; total of 32 is confirmed by several).
- Secret Seashell numbering #1-50: Zelda Dungeon's order (the total of 50 is confirmed by several).
- Color Dungeon Stone Beak: confirmed by Thonky's walkthrough; Zelda Dungeon's Color Dungeon page does not mention it.
- +Monsters and +Rupees Effects: listed on Zelda Dungeon's Chamber Stone page; Zelda Wiki has a +Monsters Effect page and Twinfinite describes the rupee effect from 50 seashells.
- Food Discovery (Apple, Green Apple): only Game8's item list.

## Open questions

1. Sources disagree on how Pieces of Heart are grouped by area (Gamepressure puts 3 in Tabahl Wasteland and 3 in Kanalet Castle; Zelda Dungeon puts 1 in each). Used Zelda Dungeon's grouping.
2. amiibo chambers: Thonky and Ladies Gamers list Great Fairy, Moblin Chief, Ball and Chain Trooper, Winged Item and Armos Knight. Zelda Dungeon lists Cracked Floor instead of Winged Item and says Winged Item comes from the Link's Awakening amiibo. Used the two-source list; Cracked Floor removed.
3. Removed, not found in any source: Key Cavern 'Extra Small Key'; 'Complete map discovery'; 'Visit all Owl Statues' (no source gives a countable set of overworld Owl Statues).
4. Hero Mode deathless: sources describe the secret ending for a deathless run without separating modes; kept both Normal and Hero checks as player challenges.
5. Cover: the alt text is written from Nintendo's page caption, not from viewing the image.

## Achievements

Hand-picked profile achievements in `data/games/the-legend-of-zelda-links-awakening/achievements.ts`. Not yet reviewed by Jan.

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Link's Awakening 100% | platinum | The whole game at 100% |
| Hero without a scratch | gold | "Deathless Endings" done |
| All 50 Secret Seashells | gold | At least 50 of { entryKind: "seashells" } (ladder "seashells") |
| All 32 Pieces of Heart | gold | At least 32 of { entryKind: "heart-pieces" } (ladder "hearts") |
| Dampé's master builder | gold | At least 24 of { idSuffix: "-chamber-dungeon-clears" } |
| Hero Mode cleared | gold | "Complete Hero Mode" done |
| Deathless on Normal | gold | "Deathless Endings" done |
| Koholint Sword | silver | "Seashell Mansion" done |
| Every figure on display | silver | At least 10 of { entryKind: "figure" } |
| Trading Sequence complete | silver | "Island Trading Quest" done |
| 25 Secret Seashells | silver | At least 25 of { entryKind: "seashells" } (ladder "seashells") |
| 16 Pieces of Heart | silver | At least 16 of { entryKind: "heart-pieces" } (ladder "hearts") |
| Eight Instruments of the Sirens | silver | At least 8 of { icon: "star", entryKind: "dungeon" } |
| Power of color | bronze | "Color Dungeon" done |
| Full Moon Cello | bronze | "Tail Cave" done |
| Explore Trading Sequence | bronze | A tick in Trading Sequence |
| Explore Secret Seashells | bronze | A tick in Secret Seashells |
| Explore Pieces of Heart | bronze | A tick in Pieces of Heart |
| Explore Color Dungeon | bronze | A tick in Color Dungeon |
| Explore Story Dungeons | bronze | A tick in Story Dungeons |
