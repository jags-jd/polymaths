# Final Fantasy VII Remake Intergrade

| Field | Value |
| ----- | ----- |
| Slug / prefix | `final-fantasy-vii-remake-intergrade` / `ff7r-` |
| Platforms | PS5, PC |
| Theme | `square` (Midgar, mako green; Rajdhani + Inter) |
| Skin | none: shared `cards` per chapter, bosses as a `gallery` in each chapter's extras |
| Mockup | `docs/design/final-fantasy-vii-remake-intergrade.*` |
| Data | `data/games/final-fantasy-vii-remake-intergrade/index.ts` (generated once from the research tables; now the source of truth) |
| Build phase | 0.4, step 5 |

## Scope (Jan, 2026-12-02)

- The mockup's lists **plus** Manuscripts (a check per book), the Corneo Colosseum challenges and every combat simulator challenge (Chapter 17 and INTERmission).
- **Not tracked:** Moogle Medals (most drop at random from crates, so there's no fixed total), every Enemy Intel entry, materia mastery, side-quest monsters as bosses.
- Every chapter has **Cleared** and **Cleared on Hard**, INTERmission's two as well.
- **Spoilers** as in the mockup: the Chapter 17–18 bosses and Nero. Chapters and their titles stay visible. Because their names would give bosses away, Chapter 17's simulator card and the Chapter 17–18 manuscripts are blurred too.
- **Bosses** are gallery cards, one gallery per chapter. Summon fights in Chadley's VR are tracked as summon materia only, not as bosses as well.
- **INTERmission weapons:** Yuffie's three found in play and Sonon's three. Cacstar was a pre-order bonus and isn't tracked.

## Structure

Sections: Chapters 1–18 (title from the game, label "Chapter N"), Episode INTERmission (label "DLC"; its cards sit under "Chapter 1: Wutai's Finest" and "Chapter 2: Covert Ops" sub-headings), Whole Game.

Each chapter section has one small card per kind of thing, only where that chapter has some:

| Card | Kind label | Icon | Notes |
| ---- | ---------- | ---- | ----- |
| Story | `chapter` | `tick`, `hard` | Cleared, Cleared on Hard |
| Side quests | `quests` | `quest` | Ch 3, 8, 9, 14 |
| Music discs | `collectibles` | `disc` | labelled `#N Title` |
| Weapons | `collectibles` | `weapon` | `Character: Weapon` |
| Summon materia | `collectibles` | `summon` | |
| Bridal candidates | `collectibles` | `dress` | Ch 9 only |
| Corneo Colosseum | `battles` | `colosseum` | Ch 9, 14 |
| Shinra Combat Simulator | `battles` | `colosseum` | Ch 17 (spoiler card), "Hard only" group |
| Manuscripts | `collectibles` | `manuscript` | "Hard only" group; label says where it comes from |

…then the chapter's bosses as a gallery ("Boss" or "Bosses"). Chapters 2 and 6 have no boss.

All trackables are `check`s. Trackable IDs leave the chapter out (`ff7r-disc-23`, `ff7r-quest-burning-thighs`, `ff7r-manuscript-tifa-06`), except the chapter clears (`ff7r-ch9-cleared`, `ff7r-int1-hard`), so an item whose chapter is disputed can move without losing anyone's progress.

**Whole Game:** Chadley's Battle Intel (20), bonus summon materia (3), mini-games (7), story extras (4), mastery (4, including the platinum).

**Goals** (automatic, never saved): Hardened Veteran (18 chapters on Hard), Best in the Business (26 side quests), Disc Jockey (31 discs), Dressed to the Nines (9 dresses), Intelligence Agent (20 reports), The Road to Revenge (both INTERmission chapters on Hard).

**Stats:** Chapters, Bosses, Side quests, Music discs, Weapons, Summons, Manuscripts.

## Counts

Locked by `tests/unit/data/final-fantasy-vii-remake-intergrade.test.ts`.

| Section | Units | Bosses |
| ------- | ----- | ------ |
| Ch 1 The Destruction of Mako Reactor 1 | 6 | 1 |
| Ch 2 Fateful Encounters | 3 | 0 |
| Ch 3 Home Sweet Slum | 17 | 0 |
| Ch 4 Mad Dash | 6 | 2 |
| Ch 5 Dogged Pursuit | 6 | 1 |
| Ch 6 Light the Way | 6 | 0 |
| Ch 7 A Trap Is Sprung | 6 | 1 |
| Ch 8 Budding Bodyguard | 28 | 2 |
| Ch 9 The Town That Never Sleeps | 40 | 1 |
| Ch 10 Rough Waters | 6 | 1 |
| Ch 11 Haunted | 9 | 2 |
| Ch 12 Fight for Survival | 4 | 1 |
| Ch 13 A Broken World | 8 | 1 |
| Ch 14 In Search of Hope | 47 | 2 |
| Ch 15 The Day Midgar Stood Still | 5 | 1 |
| Ch 16 The Belly of the Beast | 7 | 1 |
| Ch 17 Deliverance from Chaos | 34 | 8 |
| Ch 18 Destiny's Crossroads | 7 | 3 |
| Episode INTERmission | 51 | 4 |
| Whole Game | 38 | 0 |
| Goals | 6 | |
| **Total** | **340** | **32** |

By kind: 18 + 2 chapters (×2: Cleared, Hard), 32 bosses, 26 side quests, 31 music discs, 30 weapons (24 base, Yuffie 3, Sonon 3), 10 summons, 9 bridal candidates, 74 manuscripts (60 base, 14 INTERmission), 11 Corneo Colosseum + 14 Chapter 17 simulator + 3 INTERmission simulator challenges, 20 Battle Intel reports, 7 Fort Condor opponents, 6 Happy Turtle flyers, 6 Shinra Box Buster scores.

## Changes from the mockup (from research)

- Discs **#14 Main Theme of FFVII** and **#15 On Our Way** are Chapter 13, not 14 (PowerPyx ×2, GamerGuides, GameWith for #14). Settles old open question 2.
- **Ifrit** is a Chapter 3 story reward from Jessie, not "Whole Game".
- **Weiss the Immaculate** is fought in the base game's Chapter 17 combat simulator (Hard, after both INTERmission chapters), not in INTERmission.
- Added fights: Roche's bike chase (Ch 4), the Abzu rematch and Type-0 Behemoth (Ch 14), Brain Pod, Swordipede, Malboro and the Pride and Joy Prototype (Ch 17), Motor Ball and Whisper Harbinger (Ch 18).
- Yuffie's **4-Point Shuriken** added; Sonon's three staves added.
- **Bridal dresses** have no official names; labelled by look (Tifa mature / sporty / exotic, Aerith light pink / pink / red, Cloud black / blue / white).
- Fort Condor's opponents and the Happy Turtle flyers are named; Fort Condor's Hard rematches are tracked as INTERmission manuscripts I–VII.
- Battle Intel reports are named.
- Dropped from Whole Game: "Win a colosseum sparring match" (covered by the colosseum challenges), "Defeat a malboro" and "Defeat the Pride and Joy prototype" (boss cards). Added: "Bypass the Reactor 5 lock" (trophy In Lockstep).
- One card per kind per chapter instead of one tall chapter card: fills the card grid and lets "Hide done" drop finished cards.

## Sources

Fandom's FF wiki (HTTP 402), Game8, GameSpot, TrueAchievements and progameguides refused automated access, so none of them is used.

- Chapters: [Gamepressure chapters](https://www.gamepressure.com/final-fantasy-vii-remake/list-of-all-chapters/z5d278), [GameRant](https://gamerant.com/final-fantasy-7-remake-chapters-how-many/), [Fextralife progress route](https://finalfantasy7remake.wiki.fextralife.com/Game+Progress+Route)
- Bosses: [PowerPyx boss guide](https://www.powerpyx.com/final-fantasy-7-vii-remake-boss-guide-all-bosses/), [Gamepressure bosses](https://www.gamepressure.com/final-fantasy-vii-remake/bosses/z1d25f), [GamerGuides boss fights](https://www.gamerguides.com/final-fantasy-vii-remake-intergrade/guide/enemy-intel/original/boss-fights), [Fextralife bosses](https://finalfantasy7remake.wiki.fextralife.com/Bosses), [Samurai Gamers bosses](https://samurai-gamers.com/final-fantasy-7-remake/boss-guides/), [Gamepressure INTERmission bosses](https://www.gamepressure.com/final-fantasy-vii-remake/list-of-all-bosses/ze10175), [Gameranx INTERmission bosses](https://gameranx.com/features/id/234155/article/ff7r-intermission-how-to-beat-all-bosses-gigantipede-crimson-mare-nero/), [Samurai Gamers: Weiss](https://samurai-gamers.com/final-fantasy-7-remake/how-to-unlock-weiss-boss-fight/)
- Side quests: [PowerPyx walkthrough](https://www.powerpyx.com/final-fantasy-7-vii-remake-walkthrough-all-chapters-side-quests/), [RPG Site side quests](https://www.rpgsite.net/feature/9640-final-fantasy-vii-remake-side-quests-every-side-quest-and-all-their-rewards-listed), [Gamepressure quests](https://www.gamepressure.com/final-fantasy-vii-remake/list-of-all-quests/z2d28d), [Kotaku: Chapter 9 routes](https://kotaku.com/how-to-play-both-questlines-in-final-fantasy-vii-remake-1842984691)
- Music discs: [PowerPyx discs](https://www.powerpyx.com/final-fantasy-7-vii-remake-all-music-disc-locations/), [PowerPyx collectibles](https://www.powerpyx.com/final-fantasy-7-vii-remake-all-collectible-locations-guide/), [RPG Site discs](https://www.rpgsite.net/feature/9630-final-fantasy-vii-remake-music-disc-locations-the-power-of-music-where-to-get-all-music-discs), [GamerGuides music collection](https://www.gamerguides.com/final-fantasy-vii-remake-intergrade/guide/appendix/items/music-collection), [GameWith discs](https://gamewith.net/ff7/article/show/17889)
- Weapons: [PowerPyx weapons](https://www.powerpyx.com/final-fantasy-7-vii-remake-all-weapon-locations-weapon-abilities/), [RPG Site weapons](https://www.rpgsite.net/feature/9634-final-fantasy-vii-remake-weapons-guide-locations), [Samurai Gamers weapons](https://samurai-gamers.com/final-fantasy-7-remake/weapon-list-4/), [Gameranx INTERmission weapons](https://gameranx.com/features/id/234890/article/ff7r-intermission-how-to-get-all-weapons-locations-guide/)
- Summons: [PowerPyx summons](https://www.powerpyx.com/final-fantasy-7-vii-remake-all-summons-locations/), [RPG Site summons](https://www.rpgsite.net/feature/9626-final-fantasy-vii-remake-summons-guide-all-summons-and-summon-materia-locations-and-unlocks), [Samurai Gamers summons](https://samurai-gamers.com/final-fantasy-7-remake/summon-list/), [Fextralife Ramuh](https://finalfantasy7remake.wiki.fextralife.com/Ramuh+Materia), [Siliconera Item Pack](https://www.siliconera.com/free-ffvii-remake-item-pack-dlc-includes-3-materia/), [PlayStation Store Item Pack](https://store.playstation.com/en-ca/product/UP0082-PPSA01903_00-0178847627322413)
- Bridal dresses: [RPG Site dresses](https://www.rpgsite.net/feature/9635-final-fantasy-vii-remake-dresses-guide-how-to-get-every-bridal-dress-for-tifa-cloud-and-aerith-and-all-wall-market-rewards), [GameWith dresses](https://gamewith.net/ff7/article/show/17862), [Fextralife outfits](https://finalfantasy7remake.wiki.fextralife.com/Outfits)
- Battle Intel: [PowerPyx Battle Intel](https://www.powerpyx.com/final-fantasy-7-vii-remake-how-to-get-all-battle-intel-reports/), [Gamepressure Battle Intel](https://www.gamepressure.com/final-fantasy-vii-remake/chadleys-battle-intel/zad2c1)
- Manuscripts: [PowerPyx manuscripts](https://www.powerpyx.com/final-fantasy-7-vii-remake-all-manuscript-locations/), [RPG Site manuscripts](https://www.rpgsite.net/feature/9637-final-fantasy-vii-remake-manuscripts-list-locations), [Samurai Gamers INTERmission manuscripts](https://samurai-gamers.com/final-fantasy-7-remake/all-episode-intermission-manuscript-locations/), [GamerGuides INTERmission manuscripts](https://www.gamerguides.com/final-fantasy-vii-remake-intergrade/guide/intermission-dlc/items/manuscripts)
- Colosseum and simulator: [RPG Site colosseum](https://www.rpgsite.net/feature/9659-final-fantasy-vii-remake-colosseum-guide-tips-rewards-and-enemies-for-hell-house-and-all-colosseum-fights), [Samurai Gamers colosseum](https://samurai-gamers.com/final-fantasy-7-remake/corneo-colosseum-guide/), [Gamepressure colosseum](https://www.gamepressure.com/final-fantasy-vii-remake/corneo-colosseum/z4d39d), [RPG Site simulator](https://www.rpgsite.net/feature/9678-final-fantasy-vii-remake-combat-simulator-battle-guide-rewards-and-strategy-for-all-battle-trials), [Gamepressure simulator](https://www.gamepressure.com/final-fantasy-vii-remake/shinra-vr-combat-simulator/z5d39e), [GamerGuides INTERmission simulator](https://gamerguides.com/final-fantasy-vii-remake-intergrade/guide/intermission-dlc/shinra-combat-simulator)
- INTERmission activities: [Samurai Gamers Fort Condor](https://samurai-gamers.com/final-fantasy-7-remake/fort-condor-opponents/), [PowerPyx Fort Condor](https://www.powerpyx.com/final-fantasy-7-vii-remake-fort-condor-guide/), [PowerPyx flyers](https://powerpyx.com/final-fantasy-7-vii-remake-all-happy-turtle-flyers-locations), [RPG Site flyers](https://rpgsite.net/feature/11270-ff7-remake-intergrade-happy-turtle-flyers-flyer-locations-for-the-ad-campaign-quest), [Samurai Gamers Box Buster](https://samurai-gamers.com/final-fantasy-7-remake/shinra-box-buster-challenges-guide/), [Gamepressure Box Buster](https://www.gamepressure.com/final-fantasy-vii-remake/shinra-box-buster/z910143)
- Trophies: [PowerPyx trophy list](https://www.powerpyx.com/final-fantasy-vii-remake-trophy-list-revealed/), [GamerGuides trophies](https://gamerguides.com/final-fantasy-vii-remake/guide/trophies), [PowerPyx INTERmission roadmap](https://www.powerpyx.com/final-fantasy-vii-remake-intermission-yuffie-dlc-trophy-guide-roadmap/), [Samurai Gamers INTERmission trophies](https://samurai-gamers.com/?p=215355)

## Single-source items

- Chapter of Big Bertha (13), EKG Cannon (16) and Silver Staff (8): PowerPyx only (RPG Site agrees on how, not when).
- Whole Game "Learn every weapon ability" and "Learn every enemy skill" (trophies Weapons Expert, Master of Mimicry): PowerPyx's trophy list only.

## Decided after review (Jan, 2026-12-02)

- **Disc #23 Descendant of Shinobi** stays in Chapter 14 (PowerPyx, RPG Site, GameWith; GamerGuides says Chapter 8).
- **Disputed mini-bosses stay out:** The Huntsman (Ch 2), Hoodlums (Ch 3), Enigmatic Spectre (Ch 4). Their manuscripts are tracked. Levrikon, the Projector (INTERmission) and M.O.T.H. Unit (Ch 17) are out too.
- **Cloud's Madam M dress is white** (RPG Site, GameWith; Fextralife says purple).

## Open questions

1. **Exact spellings:** "Turk's Theme" vs "The Turk's Theme" / "Turks' Theme" (mockup); "Lurking in the Darkness" vs "Lurking in Darkness"; Chapter 7 "A Trap Is Sprung" capitalisation; "Abzu and Abzu Shoats" (also written "Abzu & Shoats"); "The Valkyrie" vs "Valkyrie"; "Nero the Sable" vs "Nero".
2. **Tifa's default dress:** the option reads "Something mature" or "Something refined".
3. **Battle Intel chapters:** only report 01 (Chapter 3) has a sourced chapter, so the reports live under Whole Game.
4. **Divine Gratitude** ("Get a letter from an angel"): all Chapter 14 side quests or only some? Sources disagree; the note says "its side quests".
5. **Corneo Cup story rounds** and the Chapter 17 "vs. Mayor" story match: single-source, not tracked (Hell House is a boss card).
6. **Side-quest monsters** (Cerulean Drake, Hedgehog Pie King, Tonberry and others) aren't tracked as bosses; their quests are. Add later if wanted (needs a research pass).
7. **Bonus summons on PC:** only one source says PC unlocks Chocobo Chick, Cactuar and Carbuncle automatically.
8. **Moogle Medals:** left out (no fixed total).

## Achievements

Profile achievements in `data/games/final-fantasy-vii-remake-intergrade/achievements.ts` (rules: `docs/decisions/2026-12-03-profile-achievements.md`). Reviewed by Jan on 2026-12-07. Hardest first within each tier. Spoilers are inherited from what each one points at.

| Name | Tier | Condition (plain words) | Spoiler? | Why |
| ---- | ---- | ----------------------- | -------- | --- |
| Midgar at 100% | platinum | The whole game at 100% | No | Every last thing done |
| Platinum Trophy | platinum | Whole Game › Mastery › "Earn the platinum trophy" ticked | No | The game's own platinum |
| Every boss | gold | All 32 boss cards defeated (ladder "bosses") | No | All 32, Weiss included |
| Weiss the Immaculate | gold | Weiss the Immaculate defeated (Ch 17 simulator, Hard) | Yes | The hardest fight in the game |
| Every manuscript | gold | All 74 manuscripts (ladder "manuscripts") | No | All 74, most on Hard |
| Pride and Joy Prototype | gold | Pride and Joy Prototype defeated (Top Secrets, Hard) | Yes | Top Secrets on Hard |
| Hardened Veteran | gold | The Hardened Veteran goal (all 18 chapters on Hard) | No | Every chapter on Hard |
| The Road to Revenge | gold | The Road to Revenge goal (both INTERmission chapters on Hard) | No | INTERmission on Hard |
| Pride and Joy Mk 0.5 | gold | Pride and Joy Mk 0.5 defeated (INTERmission Top Secrets, Hard) | No | INTERmission's Top Secrets on Hard |
| Destiny's Crossroads | silver | Chapter 18 cleared | No | Story finished |
| Covert Ops | silver | INTERmission Chapter 2 cleared | No | Episode INTERmission finished |
| 40 manuscripts | silver | 40 manuscripts (ladder "manuscripts") | No | Deep into Hard mode |
| Intelligence Agent | silver | The Intelligence Agent goal (all 20 Battle Intel reports) | No | Every Battle Intel report |
| Best in the Business | silver | The Best in the Business goal (all 26 side quests) | No | Every side quest |
| Dressed to the Nines | silver | The Dressed to the Nines goal (all 9 bridal candidates) | No | All nine bridal candidates |
| Disc Jockey | silver | The Disc Jockey goal (all 31 music discs) | No | Every music disc |
| Fort Condor grandmaster | bronze | Chadley beaten at Fort Condor | No | Beat Chadley at Fort Condor |
| 16 bosses | bronze | 16 boss cards defeated (ladder "bosses") | No | Half of every boss |

**Decisions (Jan, 2026-12-07)**

- **Story finished = Chapter 18 cleared**, named after the chapter ("Destiny's Crossroads") so it isn't a spoiler; no Sephiroth achievement. INTERmission: "Covert Ops" cleared, not Nero.
- **The platinum trophy is platinum tier** (a rule for every game: see the decision doc's 2026-12-07 update).
- **Every boss and Weiss both stay:** Weiss on its own is the famous brag.
- **Ladders as drafted:** bosses 16 (bronze) / 32 (gold); manuscripts 40 (silver) / 74 (gold).
- **Left out:** Malboro on its own, every weapon (30), every summon (10), the Corneo Colosseum on its own, Shinra Box Buster and the mini-games.
- **Fort Condor grandmaster stays** (bronze).
