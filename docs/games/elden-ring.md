# Elden Ring

| Field | Value |
| ----- | ----- |
| Slug / prefix | `elden-ring` / `er-` |
| Platforms | PS5, PS4, Xbox Series X\|S, Xbox One, PC |
| Theme | `souls` (Cinzel + EB Garamond) |
| Skin | none |
| Mockup | `docs/design/elden-ring.*` |
| Build phase | 0.4 (step 4) |

## Scope (Jan, 2026-11-20)

- **Base game + Shadow of the Erdtree.** DLC content sits in its own sections ("DLC Bosses", …, labelled "Shadow of the Erdtree"), so base-game progress reads cleanly. The Switch 2 Tarnished Edition is out.
- **Every boss fight, grouped by region.** Repeat bosses are one check per fight (each Night's Cavalry, each Erdtree Avatar…), with the place in the note.
- **Collectibles:** count meters (map fragments, Golden Seeds, Sacred Tears, Memory Stones, Talisman Pouches; DLC map fragments, Scadutree Fragments, Revered Spirit Ash), **every spirit ash** and **every armor set**.
- **NPC questlines:** one check each.
- **All 6 endings**, blurred.
- **Legendary trophies:** armaments, sorceries/incantations and talismans are their own gallery sections. The 6 Legendary Ashen Remains live only in the spirit ash gallery, marked with the `legendary` icon; the automatic goal "Legendary Ashen Remains" ticks itself when all 6 are done.
- **Spoilers:** endings; every boss from Crumbling Farum Azula onward and in the hidden areas (Siofra, Nokron, Ainsel, Lake of Rot, Deeproot Depths, Mohgwyn Palace, Consecrated Snowfield, Haligtree); the DLC's final area (Enir-Ilim); questlines that end in those places; and any item whose name or note mentions a blurred boss or area (see "Spoiler rule"). A region whose entries are all hidden shows "Hidden" as its sub-heading (neighbouring hidden regions share one).

## Counts

Data: `data/games/elden-ring/index.ts`, generated from the research tables (the generator was a one-off; the file is now the source of truth). Checked by `tests/unit/data/elden-ring.test.ts`.

| Section | Layout | Entries | Units | Notes |
| ------- | ------ | ------- | ----- | ----- |
| Milestones | `rows` | 5 | 5 | Roundtable Hold, Great Rune, God-Slaying Armament, Erdtree Aflame (spoiler), Platinum trophy (added 2026-12-07) |
| Bosses | `rows` | 168 | 168 | 23 regions; 28 spoilers under three "Hidden" headings |
| Endings | `rows` | 6 | 6 | all spoilers |
| Questlines | `rows` | 34 | 34 | 16 spoilers |
| Collectibles | `rows` | 5 | 5 | meters: map fragments 19, Golden Seeds 30, Sacred Tears 12, Memory Stones 8, Talisman Pouches 3 |
| Legendary Armaments | `gallery` | 9 | 9 | |
| Legendary Sorceries and Incantations | `gallery` | 7 | 7 | 4 sorceries, 3 incantations (named in the note) |
| Legendary Talismans | `gallery` | 8 | 8 | |
| Spirit Ashes | `gallery` | 64 | 64 | 6 legendary |
| Armor Sets | `gallery` | 126 | 126 | |
| DLC Bosses | `rows` | 51 | 51 | 16 regions; Enir-Ilim and Midra blurred; includes the 8 Furnace Golems |
| DLC Questlines | `rows` | 14 | 14 | |
| DLC Collectibles | `rows` | 3 | 3 | meters: map fragments 5, Scadutree Fragments 50, Revered Spirit Ash 25 |
| DLC Spirit Ashes | `gallery` | 20 | 20 | |
| DLC Armor Sets | `gallery` | 30 | 30 | |
| Goals | — | 1 | 1 | automatic: Legendary Ashen Remains (6) |
| **Total** | | | **551** | 550 in sections + 1 goal |

Stat tiles: Bosses 219, Legendary items 30, Spirit ashes 84, Armor sets 156, Questlines 48.

**IDs.** Entry and trackable IDs differ by a category word:

| Thing | Entry | Trackable |
| ----- | ----- | --------- |
| Boss | `er-<name>` | `er-boss-<name>` |
| Repeat boss | `er-<name>-<region>` (or a place, when it repeats in one region) | `er-boss-<name>-<region>` |
| Questline | `er-quest-<npc>` | `er-questline-<npc>` |
| Spirit ash | `er-spirit-<name>` | `er-ash-<name>` (no "-ashes") |
| Armor set | `er-set-<name>` | `er-armor-<name>` (no "-set") |
| Legendary item | `er-item-<name>` | `er-legendary-<name>` |
| Meter | `er-<thing>` | `er-collect-<thing>` |
| Ending | `er-ending-<name>` | `er-end-<name>` |
| Milestone | `er-<name>` | `er-milestone-<name>` |

**Spoiler rule** (applied by the generator, checked by a unit test): a boss in a blurred region; a questline that ends late (research column `late`); or any entry whose name or note mentions something blurred: a blurred boss (full name or the part before its comma), a blurred region, an ending, or a hand-kept word ("Erdtree burn", "Frenzied Flame"…). Names a boss that isn't blurred also uses don't count ("Death Rite Bird", "Godfrey"). Exceptions, because the player sees them early: "Beast Clergyman" (Gurranq), "Needle Knight Leda", and "Farum Azula" in names (Beastman of Farum Azula, Azula Beastman Ashes); "Farum Azula" in a note still counts. DLC entries also blur on "Radahn", "Consort" and Leda's final fight. Side effects worth knowing: Midra, Lord of Frenzied Flame is blurred (the name contains an ending's), and so is the Golden Order Greatsword (its boss is in the Snowfield).

**Left out:**

- **Mini-bosses that only some guides list.** Base game: Game8's extra Lion Guardians, Crucible Knights and tree-spirit "trios"; the Haligtree Putrid Avatars; the Leyndell and Deeproot Erdtree Avatars; the second Draconic Tree Sentinel in Farum Azula; Elder Dragon Greyoll (a field enemy per Fextralife). DLC: the Dragon's Pit Magma Wyrm (no boss bar), Crucible Knight Devonia, Sir Ansbach's storehouse fight and Jolán's fight.
- **NPC invaders**, unless the wikis list them as bosses.
- **Second phases:** one row per fight, written "A / B".
- **Questlines:** Melina (main story), Renna (part of Ranni's), D's twin, the Spirit Jellyfish, Ensha, Gideon, the Wandering Artist, and one-off merchants.
- **Armor:** altered sets (both wikis fold them into the parent set), 43 pieces that belong to no set, Millicent's Set (cut content), the Switch 2 Tarnished Edition sets.
- **Spirit ashes:** the Stormhawk King (can't be summoned).
- **Meters:** Stonesword Keys (no fixed total).
- **Trophy bosses** are already boss checks, so they aren't repeated as milestones. The DLC has no trophies.

## Sources

Bosses (base game):
- [Bosses (Fextralife)](https://eldenring.wiki.fextralife.com/Bosses), plus about 50 single-boss pages for repeat bosses' locations
- [Enemies/Bosses (eldenring.wiki.gg)](https://eldenring.wiki.gg/wiki/Enemies/Bosses)
- [All bosses (Game8)](https://game8.co/games/Elden-Ring/archives/352362), [Optional boss locations (Game8)](https://game8.co/games/Elden-Ring/archives/369053)
- [All bosses (PowerPyx)](https://www.powerpyx.com/elden-ring-boss-guide-all-bosses/) (68 entries only)

Bosses (DLC):
- [Bosses (Fextralife)](https://eldenring.wiki.fextralife.com/Bosses) and [Enemies/Bosses (wiki.gg)](https://eldenring.wiki.gg/wiki/Enemies/Bosses)
- [DLC bosses (Game8)](https://game8.co/games/Elden-Ring/archives/457029), [DLC boss guide (PowerPyx)](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-boss-guide-all-bosses/), [DLC bosses (PC Gamer)](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-bosses/)

Furnace Golems (DLC, added 2026-12-02; every golem is in 6–7 of these):
- [Furnace Golem (wiki.gg)](https://eldenring.wiki.gg/wiki/Furnace_Golem), [Furnace Golem (Fextralife)](https://eldenring.wiki.fextralife.com/Furnace+Golem)
- [Furnace Golem (Game8)](https://game8.co/games/Elden-Ring/archives/458708), [DLC bosses (Game8)](https://game8.co/games/Elden-Ring/archives/457029)
- [Furnace Golems (PC Gamer)](https://www.pcgamer.com/games/rpg/elden-ring-furnace-golems-crystal-tears/), [DLC bosses (PC Gamer)](https://www.pcgamer.com/games/rpg/elden-ring-shadow-of-the-erdtree-bosses/)
- [Furnace Golem locations (PowerPyx)](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-all-furnace-golem-locations-walking-fire-giants/) (lists 7: one "Ruins of Unte" entry for the two Unte golems)

Spirit ashes and legendaries:
- [Spirit Ashes (Fextralife)](https://eldenring.wiki.fextralife.com/Spirit_Ashes), [Ashes (wiki.gg)](https://eldenring.wiki.gg/wiki/Ashes), [Game8 spirit ash lists](https://game8.co/games/Elden-Ring/archives/356059) and [DLC](https://game8.co/games/Elden-Ring/archives/457191)
- [Legendary Equipment (Fextralife)](https://eldenring.wiki.fextralife.com/Legendary_Equipment), [Trophy guide (PowerPyx)](https://www.powerpyx.com/elden-ring-trophy-guide-roadmap/), [Legendary armaments (PowerPyx)](https://www.powerpyx.com/elden-ring-all-legendary-armament-locations/), [Ashen remains (PowerPyx)](https://www.powerpyx.com/elden-ring-all-ashen-remains-locations/), Game8 legendary lists

Armor sets:
- [Armor (Fextralife)](https://eldenring.wiki.fextralife.com/Armor) (set list and set pages), [Armor Sets (wiki.gg)](https://eldenring.wiki.gg/wiki/Armor_Sets)

Questlines, meters, endings, trophies:
- [Side Quests (Fextralife)](https://eldenring.wiki.fextralife.com/Side+Quests), [All quests (game-checklists.com)](https://game-checklists.com/elden-ring/all-quests/), [Quests (Gamepressure)](https://www.gamepressure.com/elden-ring/list-of-all-quests/z8fc69), [Questlines (Game8)](https://game8.co/games/Elden-Ring/archives/353024), [DLC questlines (GamesRadar)](https://www.gamesradar.com/games/action-rpg/shadow-of-the-erdtree-questlines-npc-quests/), [DLC side quests (PowerPyx)](https://www.powerpyx.com/elden-ring-shadow-of-the-erdtree-dlc-all-side-quests/)
- [Endings (Fextralife)](https://eldenring.wiki.fextralife.com/Endings), [Endings (wiki.gg)](https://eldenring.wiki.gg/wiki/Endings)
- [Achievements and Trophies (wiki.gg)](https://eldenring.wiki.gg/wiki/Achievements_and_Trophies), [Trophies (Exophase)](https://www.exophase.com/game/elden-ring-psn/trophies/)
- Meter totals: Fextralife and wiki.gg item pages; base map fragments from PC Gamer and GamesRadar (Fextralife's page is empty)

## Single-source items

None. Every row is in at least two sources. Weakest: Witch-Hunter Jerren, War Counselor Iji and The Great-Jar (game-checklists.com and Game8 only); base-game map fragments (two guides, no wiki).

## Open questions

1. **Golden Seeds:** sources give 41, 42 or 44. The meter counts to 30 (what the flasks need); the true total is unconfirmed.
2. ~~**DLC boss count.**~~ Resolved (Jan, 2026-12-02): the 8 Furnace Golems are in (51 DLC fights). Their regions follow wiki.gg: the Ellac River golem is Gravesite Plain (PowerPyx says Cerulean Coast) and the Highroad Cross camp golem is Scadu Altus (Game8 and Fextralife say Shadow Keep; it stands outside the keep).
3. ~~**Boss names.**~~ Resolved (Jan, 2026-12-02): names follow the in-game health bar, as on eldenring.wiki.gg. Changed: Alabaster Lord → **Onyx Lord**, Blackgaol Knight → **Knight of the Solitary Gaol** (both renamed in a game update), Spirit-Caller Snail → **Spiritcaller Snail**; "Tree Sentinel duo" → "Tree Sentinel (duo)" for consistency. Confirmed as they were: Roundtable Knight Vyke, Nox Swordstress & Nox Monk, Sir Gideon Ofnir, the All-Knowing. IDs are unchanged (`er-alabaster-lord`, `er-blackgaol-knight`, `er-spirit-caller-snail`). Not confirmable on wiki.gg: the health-bar names in Leda's fight ("Miquellan Loyalists" there) and Dryleaf Dane's duel. Two-phase names ("A / B") aren't yet applied to Malenia, Radahn (Consort) or Messmer; "Godfrey (Golden Shade)" is our label (wiki.gg: "(Phantom)").
4. **Armor set names:** the game names pieces, not sets, so 14 sets differ between wikis (e.g. Queen of the Full Moon Set / Queen's Set, General Radahn Set / Radahn's Set, Divine Beast Set / Divine Beast Warrior Set). Fextralife's names are used.
5. **Repeat-boss edge cases:** Glintstone Dragon Adula and Ancient Dragon Lansseax are one row each (two encounters, one kill). Jagged Peak Drakes: 2 fights, following both wikis (Jan, 2026-12-02; PowerPyx and PC Gamer count 3 drakes). The Hinterland Tree Sentinels are one duo row.
6. **Locations in dispute:** Putrid Crystalian Trio (Sellia Hideaway vs Dragonbarrow Cave); the Snowfield Death Rite Bird (Apostate Derelict vs Ordina); several DLC bosses' regions (Black Knight Garrew, Death Knight, Jori, Red Bear, Commander Gaius, Scadutree Avatar). IDs don't depend on the region except for repeat bosses.
7. **Merged questlines:** Millicent + Gowry, Brother Corhyn + Goldmask, Irina + Edgar are one row each; Tanith and St. Trina are their own rows though one source folds them into Rya's / Thiollier's quests.
8. **Late-quest calls:** Hyetta and Dung Eater end underground below Leyndell but aren't "late"; they're blurred anyway because their notes name endings. Blaidd, Iji, Jar-Bairn, Diallos and Roderika are blurred because they end after a late event.
9. **Missable / one-per-playthrough:** Bolt of Gransax, Ancient Dragon Florissax, Jolán (and Jolán and Anna), Devourer's Scepter. Is Nepheli Loux Puppet vs Dung Eater Puppet one or the other per playthrough (Seluvis's potion)?
10. **Age of Order:** Goldmask's questline only (wiki.gg) or Goldmask and Corhyn (Fextralife)?
11. ~~**Spoiler breadth.**~~ Resolved (Jan, 2026-12-02): keep it. Anything whose name or note points at a blurred place or boss stays blurred (31 base and 7 DLC armor sets, 15 spirit ashes, 5 legendary talismans, 2 armaments, Midra).
12. **Art:** galleries use placeholders; portraits are allowed in the personal phase.

## Achievements

Profile achievements in `data/games/elden-ring/achievements.ts` (rules: `docs/decisions/2026-12-03-profile-achievements.md`). Reviewed by Jan on 2026-12-07. 28 in all, hardest first within each tier. Counts come from the game data; tiers and "why" are judgement calls. Ladders: **bosses** (base game, 50 / 100 / 168), **dlc-bosses** (25 / 51), **armor** (50 / 156), **spirit-ashes** (40 / 84).

| Name | Tier | Condition (plain words) | Spoiler? | Why |
| ---- | ---- | ----------------------- | -------- | --- |
| Elden Ring 100% | Platinum | The whole game at 100% | No | Everything done |
| Platinum trophy | Platinum | Milestones › "Platinum trophy" ticked | No | The game's own platinum |
| All 168 base game bosses felled | Gold | 168 boss entries in Bosses (ladder "bosses") | No | Every base game boss |
| All 156 armor sets | Gold | 156 armor sets, base + DLC (ladder "armor") | No | Every armor set |
| All 48 questlines | Gold | 48 questlines, base + DLC | No | Every questline |
| All 6 endings | Gold | All 6 ending entries done | No | Every ending |
| All 51 Shadow of the Erdtree bosses felled | Gold | 51 boss entries in DLC Bosses (ladder "dlc-bosses") | No | Every DLC boss |
| All 84 spirit ashes | Gold | 84 spirit ashes, base + DLC (ladder "spirit-ashes") | No | Every spirit ash |
| Felled Promised Consort Radahn | Gold | `er-promised-consort-radahn` done | Yes | Shadow of the Erdtree's final boss |
| Felled Malenia, Blade of Miquella | Gold | `er-malenia-blade-of-miquella` done | Yes | Late-game boss |
| All 30 legendary items | Gold | 30 trackables with the `legendary` icon | No | Every legendary item |
| 50 Scadutree Fragments | Gold | Scadutree Fragments meter full (50) | No | Scadutree Blessing maxed |
| 30 Golden Seeds | Gold | Golden Seeds meter full (30) | No | Flasks fully upgraded |
| 100 bosses felled | Silver | 100 boss entries in Bosses (ladder "bosses") | No | Base game boss ladder |
| 25 Shadow of the Erdtree bosses felled | Silver | 25 boss entries in DLC Bosses (ladder "dlc-bosses") | No | DLC boss ladder |
| Felled Dragonlord Placidusax | Silver | `er-dragonlord-placidusax` done | Yes | Hidden boss |
| Felled Messmer the Impaler | Silver | `er-messmer-the-impaler` done | No | Shadow Keep's lord |
| Felled Bayle the Dread | Silver | `er-bayle-the-dread` done | No | Optional DLC boss |
| Reached Enir-Ilim | Silver | Any tick in the Enir-Ilim group of DLC Bosses | Yes | The DLC's final area |
| Reached Crumbling Farum Azula | Silver | Any tick in the Crumbling Farum Azula group of Bosses | Yes | Late-game area |
| Reached Miquella's Haligtree | Silver | Any tick in the "Miquella's Haligtree / Elphael" group of Bosses | Yes | Hidden region |
| Felled Radagon of the Golden Order / Elden Beast | Silver | `er-radagon-of-the-golden-order` done | Yes | Story finished |
| Felled Starscourge Radahn | Silver | `er-starscourge-radahn` done | No | Famous demigod fight |
| 50 armor sets | Silver | 50 armor sets (ladder "armor") | No | Armor ladder |
| 50 bosses felled | Bronze | 50 boss entries in Bosses (ladder "bosses") | No | Base game boss ladder |
| 40 spirit ashes | Bronze | 40 spirit ashes (ladder "spirit-ashes") | No | Spirit ash ladder |
| Felled Godrick the Grafted | Bronze | `er-godrick-the-grafted` done | No | The first shardbearer |
| Felled Margit, the Fell Omen | Bronze | `er-margit-the-fell-omen` done | No | The first wall |

**Decisions (Jan, 2026-12-07)**

- **Platinum trophy added to the data** (Milestones, one check, icon `trophy`) so it can be the platinum achievement (rule: the decision doc's 2026-12-07 update). The game total goes from 550 to 551.
- **Two boss ladders**, one per part: base game 50 / 100 / 168 and DLC 25 / 51. "100 bosses" is silver (it was gold out of 219).
- **Story finished = Radagon / Elden Beast** (silver), not an ending: an ending tick names which ending. "All 6 endings" stays gold and isn't blurred (the Endings section isn't a spoiler section, only its entries).
- **Bosses picked:** Malenia and Promised Consort Radahn gold; Placidusax, Messmer, Bayle, Starscourge Radahn and Radagon / Elden Beast silver; Godrick and Margit bronze. Left out: Mohg, Maliketh, Godfrey / Hoarah Loux, Rellana, Midra, Fire Giant.
- **Added:** 50 Scadutree Fragments (gold) and Reached Crumbling Farum Azula (silver, spoiler).
- **"30 Golden Seeds"** is the meter's 30, not every seed in the game (open question 1).
- **Left out:** the Legendary Ashen Remains goal (covered by "All 30 legendary items"), map fragments, Sacred Tears, reached-area badges for the Consecrated Snowfield and the underground regions.
