# Ratchet & Clank: Rift Apart

| Field | Value |
| ----- | ----- |
| Slug / prefix | `ratchet-clank-rift-apart` / `rcra-` |
| Publisher | Sony Interactive Entertainment |
| Platforms | PS5, PC |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-15, with /dev/import (not yet reviewed by Jan) |

## Before review

- Imported on 2026-12-15 from Jan's batch of fixed game JSONs (`polymaths-fixed-42`), with the import tool's own checks and file writer, and **shipped before a checklist review** (as Donkey Kong Bananza was).
- **Sources are missing.** The file cites only a general guide directory: the original sources were lost and the items were not re-researched (see Open questions). Every item needs checking against a game-specific source before it can be trusted (CLAUDE.md: "Accurate or absent").
- Cover: a low-res Wikipedia copy (`official-unlicensed`), centred crop; adjust in `/dev/covers` if needed. Its `PROFILE_BOXES` colour in `lib/themes/tokens.ts` is a placeholder choice.

## Scope

- Existing checklist edition and DLC scope as supplied; not independently reconciled

## Counts

Data: `data/games/ratchet-clank-rift-apart/index.ts`. 311 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| Corson V (Corson V) | `rows` | 8 | 8 | none |
| Sargasso (Sargasso) | `rows` | 72 | 72 | none |
| Scarstu Debris Field (Scarstu Debris Field) | `rows` | 12 | 12 | none |
| Savali (Savali) | `rows` | 27 | 27 | 1 |
| Blizar Prime (Blizar Prime) | `rows` | 32 | 32 | none |
| Torren IV (Torren IV) | `rows` | 6 | 6 | none |
| Cordelion (Cordelion) | `rows` | 15 | 15 | none |
| Ardolis (Ardolis) | `rows` | 8 | 8 | whole section |
| Viceron (Viceron) | `rows` | 8 | 8 | whole section |
| Battleplex (Battleplex) | `rows` | 14 | 14 | none |
| Weapons (Weapons) | `rows` | 20 | 60 | none |
| Trophies (Trophies) | `rows` | 47 | 47 | 4 |
| Challenge Mode (Challenge Mode) | `rows` | 2 | 2 | whole section |

## Sources

- [PowerPyx guide directory (reference for follow-up verification)](https://www.powerpyx.com/guides/): Follow-up reference for checking existing inventory; original source provenance unknown.

## Single-source items

None listed.

## Open questions

1. Original source URLs were not retained in accessible records. Source attribution and item-by-item verification are outstanding.
2. Schema migration only. Completeness, factual accuracy, platform availability and spoiler coverage were not re-researched; existing entries retained.
3. Repair reference added for navigation; original source provenance and item-level verification remain outstanding. general directory only; game-specific source still missing.

## Achievements

Hand-picked profile achievements in `data/games/ratchet-clank-rift-apart/achievements.ts`. Golds re-picked 2026-12-17; not yet reviewed by Jan. Silver and bronze are hidden (`docs/decisions/2026-12-17-gold-and-platinum-only.md`).

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Checklist complete | platinum | The whole game at 100% |
| Every trophy | gold | All 47 trophies |
| Challenge Mode finished | gold | The story, twice |
| Full arsenal | gold | All 20 weapons, fully upgraded |
| Battleplex champion | gold | All 14 arena challenges |
| Every Gold Bolt | gold | All 25 Gold Bolts |
| Every armor piece | gold | All 24 pieces |
| Every Spybot | gold | All 10 Spybots |
| Every Zurpstone | gold | All 60 on Sargasso |
| Every Blizon Crystal | gold | All 30 crystals |
| Zurpstone milestone | silver | At least 30 of { entryKind: "zurpstone" } (ladder "zurpstone") |
| Weapon milestone | silver | At least 30 of { entryKind: "weapon" } (ladder "weapon") |
| Trophy milestone | silver | At least 23 of { entryKind: "trophy" } (ladder "trophy") |
| Crystal milestone | silver | At least 15 of { entryKind: "crystal" } (ladder "crystal") |
| Gold Bolt milestone | silver | At least 12 of { entryKind: "gold-bolt" } (ladder "gold-bolt") |
