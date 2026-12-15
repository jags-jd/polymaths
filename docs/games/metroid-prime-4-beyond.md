# Metroid Prime 4: Beyond

| Field | Value |
| ----- | ----- |
| Slug / prefix | `metroid-prime-4-beyond` / `mp4-` |
| Publisher | Nintendo |
| Platforms | Nintendo Switch, Nintendo Switch 2 |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-15, with /dev/import (not yet reviewed by Jan) |

## Before review

- Imported on 2026-12-15 from Jan's batch of fixed game JSONs (`polymaths-fixed-42`), then replaced the same day with the re-researched version (43 game-specific sources). Not yet reviewed by Jan.
- One fix on import: "Southwest desert west of Floating Path" (a Missile Expansion in the open desert) was tagged with the group "Shrines", which split that group in two (the importer refuses that). Its group was removed; IDs unchanged.
- Cover: the file pointed at Nintendo UK's game page; the cover is still the low-res Wikipedia copy added on import (`official-unlicensed`). Its `PROFILE_BOXES` colour in `lib/themes/tokens.ts` is a placeholder choice.
- Logbook entries are meters; a meter counts as one unit, done only when full (docs/data-model.md), so the open question about meters is how the engine is meant to work.

## Scope

- Metroid Prime 4: Beyond (Retro Studios/Nintendo, released 4 December 2025) for Nintendo Switch and the Nintendo Switch 2 Edition; both have the same item list. Base game only; no DLC has been announced. amiibo extras are optional and listed separately.

## Counts

Data: `data/games/metroid-prime-4-beyond/index.ts`. 182 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| UTO Research Center (Prologue) | `rows` | 1 | 1 | none |
| Fury Green (Jungle region) | `rows` | 14 | 16 | none |
| Volt Forge (Industrial region) | `rows` | 15 | 17 | none |
| Sol Valley (Desert hub) | `rows` | 25 | 26 | none |
| Sol Valley Shrines (Six shrine challenges) | `cards` | 6 | 6 | none |
| Ice Belt (Frozen region) | `rows` | 17 | 18 | none |
| Flare Pool (Volcanic region) | `rows` | 16 | 21 | none |
| Great Mines (Final key region) | `rows` | 15 | 16 | whole section |
| Story Equipment (Upgrades and chips) | `gallery` | 33 | 33 | 5 |
| Key Collectibles (Story progression) | `cards` | 3 | 13 | 2 |
| Logbook (Logbook scans) | `cards` | 7 | 7 | none |
| Scout Bots (Six areas) | `cards` | 1 | 6 | none |
| amiibo Extras (Optional amiibo content) | `gallery` | 2 | 2 | none |

## Sources

- [Omega Metroid: Energy Tanks](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/energy-tanks/): All region sections: 14 Energy Tanks by room
- [Omega Metroid: Missile Expansions by Area](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/missile-expansions-by-area/): All region sections: Missile Expansions by room
- [Gamer Guides: Missile Expansion checklist](https://www.gamerguides.com/metroid-prime-4-beyond/checklists/missile-expansion-locations): Missile Expansion total of 48
- [Ludo.guide: Missile Expansions](https://www.ludo.guide/guide/metroid-prime-4-beyond/missile-expansions): Missile Expansion total of 48 (third source)
- [Omega Metroid: Shot Expansions by Area](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/shot-expansions-by-area/): All region sections: Shot Expansions by room
- [Game8: All Shot Expansion Locations](https://game8.co/games/Metroid-Prime-4-Beyond/archives/569132): Shot and Large Shot Expansions by room; 6 Large Shot Expansions
- [Gamer Guides: Shot Expansion checklist](https://www.gamerguides.com/metroid-prime-4-beyond/checklists/shot-expansion-locations): 39 regular Shot Expansion locations
- [Ludo.guide: Full List of Items](https://www.ludo.guide/guide/metroid-prime-4-beyond/full-list-of-items): Per-region item counts; Large Shot, Power Bomb and Boost Tank counts
- [Ludo.guide: Shot Expansions](https://www.ludo.guide/guide/metroid-prime-4-beyond/shot-expansions): Ice Belt Deep Archive Access and Security Gates Shot Expansions
- [Gamereactor: Fury Green expansions guide](https://embed.gamereactor.eu/metroid-prime-4-beyond-fury-green-guide-to-missile-expansions-elemental-shot-expansions-and-energy-tanks-1646463/): Fury Green and UTO Research Center counts
- [Gamereactor: Volt Forge expansions guide](https://embed.gamereactor.eu/metroid-prime-4-beyond-volt-forge-guide-to-missile-expansions-elemental-shot-expansions-and-energy-tanks-1646653/): Volt Forge counts
- [Gamereactor: Sol Valley expansions guide](https://embed.gamereactor.eu/metroid-prime-4-beyond-sol-valley-guide-to-missile-expansions-elemental-shot-expansions-and-energy-tanks-1646503/): Sol Valley counts, Power Bombs and Boost Tanks
- [Gamereactor: Ice Belt expansions guide](https://embed.gamereactor.eu/metroid-prime-4-beyond-ice-belt-guide-to-missile-expansions-elemental-shot-expansions-and-energy-tanks-1646673/): Ice Belt counts and rooms
- [Gamereactor: Flare Pool expansions guide](https://embed.gamereactor.eu/metroid-prime-4-beyond-flare-pool-guide-to-missile-expansions-elemental-shot-expansions-and-energy-tanks-1646593/): Flare Pool counts
- [Gamereactor: Great Mines expansions guide](https://embed.gamereactor.eu/metroid-prime-4-beyond-great-mines-guide-to-missile-expansions-elemental-shot-expansions-and-energy-tanks-1646693/): Great Mines counts
- [Game8: Viewros (Sol Valley) Interactive Map](https://game8.co/games/Metroid-Prime-4-Beyond/archives/567583): Sol Valley Energy Tanks, Power Bomb Expansions and Vi-O-La Boost Tanks
- [Omega Metroid: Shrine Guide](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/shrine-guide/): Sol Valley Shrines: six shrines and their rewards
- [Nintendo Life: Power Suit Upgrade Locations](https://www.nintendolife.com/guides/metroid-prime-4-beyond-power-suit-upgrade-locations): Story Equipment: 24 suit upgrades
- [Gamereactor: Guide to all of Samus Aran's upgrades and suits](https://embed.gamereactor.eu/metroid-prime-4-beyond-guide-to-all-of-samus-arans-upgrades-and-suits-1645383/): Story Equipment: Psychic Crystal, Vi-O-La, Fire Chip
- [Game8: List of All Chip Upgrades](https://game8.co/games/Metroid-Prime-4-Beyond/archives/569316): Story Equipment: chips and charged shots
- [Metroid Wiki (Fandom): Thunder Shot](https://metroid.fandom.com/wiki/Thunder_Shot): Story Equipment: Thunder Chip
- [Metroid Wiki (Fandom): Ice Shot](https://metroid.fandom.com/wiki/Ice_Shot): Story Equipment: Ice Chip
- [Game8: Green Energy Crystal Guide](https://game8.co/games/Metroid-Prime-4-Beyond/archives/569335): Story Equipment and Key Collectibles: Green Energy rewards, 200% gallery
- [Metroid Wiki (Fandom): Green Energy Crystal](https://metroid.fandom.com/wiki/Green_Energy_Crystal): Memory Fruit, Legacy Suit and 200% (second source)
- [Game8: Chrono Tower Walkthrough](https://game8.co/games/Metroid-Prime-4-Beyond/archives/569542): Teleporter Chip, Teleporter Patches, six Mech Parts, Psychic Spider Ball
- [Metroid Wiki (Fandom): Master Teleporter](https://metroid.fandom.com/wiki/Master_Teleporter): Key Collectibles: five Master Teleporter Keys
- [Game8: Complete Story Walkthrough](https://game8.co/games/Metroid-Prime-4-Beyond/archives/567536): Key Collectibles: five Master Teleporter Keys (second source)
- [Omega Metroid: Mech Parts Guide](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/mech-parts-guide/): Key Collectibles: six Mech Parts
- [Videogames Chronicle: All Mech Parts locations](https://www.videogameschronicle.com/guide/metroid-prime-4-all-mech-parts-locations-guide/): Key Collectibles: six Mech Parts (second source)
- [Omega Metroid: Logbook Guide - Biology](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/logbook-guide-biology/): Logbook: Galactic Federation 6, Sylux Forces 4, Viewros Biology 53
- [Omega Metroid: Logbook Guide - Technology](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/logbook-guide-technology/): Logbook: Research 18
- [Omega Metroid: Logbook Guide - Lamorn Legacy](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/logbook-guide-lamorn-legacy/): Logbook: Lamorn Lore 10
- [Omega Metroid: Logbook Guide - Machines](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/logbook-guide-machines/): Logbook: Viewros Machines
- [Nintendo Life: Scan Logbook Locations, Including All Missable Scans](https://nintendolife.com/guides/metroid-prime-4-beyond-scan-logbook-locations-including-all-missable-scans): Logbook: category totals and missable scans
- [Omega Metroid: Scout Bot Locations](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/scout-bot-locations/): Scout Bots: six, Thunder Shot needed
- [Videogames Chronicle: All Scout Bot Locations](https://www.videogameschronicle.com/guide/metroid-prime-4-scout-bot-locations-how-to-get-100-items-easy): Scout Bots: one in each of six areas (second source)
- [Nintendo Life: All amiibo unlocks](https://www.nintendolife.com/guides/metroid-prime-4-beyond-amiibo-unlocks-revealed): amiibo Extras: Vi-O-La Radio and Vi-O-La skins
- [Omega Metroid: amiibo](https://omegametroid.com/metroid-prime-4-beyond-walkthrough/amiibo/): amiibo Extras (second source)
- [Game8: Difficulty Settings Explained](https://game8.co/games/Metroid-Prime-4-Beyond/archives/569103): Goals: Hard Mode unlocks after a Normal clear
- [Game8: All Endings Explained](https://game8.co/games/Metroid-Prime-4-Beyond/archives/569679): Goals: 100% ending requirements
- [Videogames Chronicle: How to get the best ending](https://www.videogameschronicle.com/guide/metroid-prime-4-secret-ending-guide/): Goals: 100% ending (second source)
- [Wikipedia: Metroid Prime 4: Beyond](https://en.wikipedia.org/wiki/Metroid_Prime_4:_Beyond): Edition: developer, platforms, release date
- [Nintendo UK: Metroid Prime 4: Beyond](https://www.nintendo.com/en-gb/Games/Nintendo-Switch-games/Game-2593922.html): Cover and platforms

## Single-source items

- Viewros Biology 53 scans: Omega Metroid's Biology list (Nintendo Life's category split differs).
- Research 18 scans: Omega Metroid's Technology list (Nintendo Life counts 16).
- Lamorn Data Logs 17 scans: Nintendo Life only (Omega Metroid's list was cut off when read).
- Teleporter Chip and Teleporter Patches as separate upgrades: Game8 and Omega Metroid describe them, but neither lists them as upgrades.

## Open questions

1. Shot Expansion totals differ between guides: 38 regular + 6 Large (Game8, Omega Metroid), 39 regular (Gamer Guides) and 42 in one list (Nintendo Life). Kept 39 + 6; the disputed one is in Ice Belt, where Ludo.guide and Gamer Guides list both Deep Archive Access and Tracking Operations.
2. Omega Metroid numbers 49 Missile Expansions, including a Sinkhole one in Fury Green and Blast Mining twice; Gamer Guides, Ludo.guide, IGN and Gameswelt give 48. Kept 48, without Sinkhole.
3. Logbook total: these categories add up to 127; Nintendo Life lists 129 entries. The 2-entry gap is unresolved.
4. Logbook trackables are meters (Viewros Biology is over 30, too many for pips). If the import counts a meter as one unit, the logbook will under-count in stats; no section label states a number.
5. Not added: the Sylux amiibo's secret-ending movie and the daily amiibo bonuses (shield, boost recovery), as they are not permanent unlocks to tick.
6. Cover: the alt text is written from news descriptions, not from viewing the image.

## Achievements

Hand-picked profile achievements in `data/games/metroid-prime-4-beyond/achievements.ts`. Not yet reviewed by Jan.

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Metroid Prime 4: Beyond 100% | platinum | The whole game at 100% |
| Hard Mode cleared | gold | "Hard Mode clear" done |
| The full story | gold | "Best ending" done |
| All 45 Shot Expansions | gold | At least 45 of { idSuffix: "-shot-expansion" } (ladder "shots") |
| All 48 Missile Expansions | gold | At least 48 of { idSuffix: "-missile-expansion" } (ladder "missiles") |
| All 14 Energy Tanks | gold | At least 14 of { idSuffix: "-energy-tank" } |
| Altar of Legacy | silver | "Legacy Suit" done |
| All 5 Power Bomb Expansions | silver | At least 5 of { idSuffix: "-power-bomb-expansion" } |
| Every shrine solved | silver | At least 6 of { entryKind: "shrine" } |
| All 6 Scout Bots | silver | At least 6 of { entryKind: "scout-bot" } |
| 24 Missile Expansions | silver | At least 24 of { idSuffix: "-missile-expansion" } (ladder "missiles") |
| Escape from Viewros | silver | "Finish the story" done |
| Vi-O-La rider | bronze | "Vi-O-La" done |
| Explore Flare Pool | bronze | A tick in Flare Pool |
| Explore Sol Valley | bronze | A tick in Sol Valley |
| Explore Volt Forge | bronze | A tick in Volt Forge |
| Explore Fury Green | bronze | A tick in Fury Green |
| Explore UTO Research Center | bronze | A tick in UTO Research Center |
