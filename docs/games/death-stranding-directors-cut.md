# Death Stranding Director's Cut

| Field | Value |
| ----- | ----- |
| Slug / prefix | `death-stranding-directors-cut` / `dsdc-` |
| Publisher | Sony Interactive Entertainment |
| Platforms | PS5, PC |
| Theme | `default` |
| Skin | none |
| Imported | 2026-12-15, with /dev/import (not yet reviewed by Jan) |

## Before review

- Imported on 2026-12-15 from Jan's batch of fixed game JSONs (`polymaths-fixed-42`), with the import tool's own checks and file writer, and **shipped before a checklist review** (as Donkey Kong Bananza was).
- **Sources are missing.** The file cites only a general guide directory: the original sources were lost and the items were not re-researched (see Open questions). Every item needs checking against a game-specific source before it can be trusted (CLAUDE.md: "Accurate or absent").
- Cover: a low-res Wikipedia copy (`official-unlicensed`), centred crop; adjust in `/dev/covers` if needed. Its `PROFILE_BOXES` colour in `lib/themes/tokens.ts` is a placeholder choice.
- The cover is the original Death Stranding cover, not the Director's Cut's (the same as FF7R, which uses the base game's).

## Scope

- Existing checklist edition and DLC scope as supplied; not independently reconciled

## Counts

Data: `data/games/death-stranding-directors-cut/index.ts`. 467 units in all.

| Section | Layout | Entries | Units | Spoilers |
| ------- | ------ | ------- | ----- | -------- |
| Memory Chips (Memory Chips) | `rows` | 56 | 56 | none |
| Eastern facilities (Eastern facilities) | `rows` | 7 | 35 | none |
| Central facilities (Central facilities) | `rows` | 15 | 75 | none |
| Mountain facilities (Mountain facilities) | `rows` | 14 | 70 | none |
| Network-only endpoints (Network-only endpoints) | `rows` | 3 | 3 | whole section |
| Named Orders for Sam (Named Orders for Sam) | `rows` | 9 | 9 | none |
| Director’s Cut missions and unlocks (Director’s Cut missions and unlocks) | `rows` | 8 | 8 | none |
| Director’s Cut structures (Director’s Cut structures) | `rows` | 14 | 14 | none |
| Structure upgrades (Structure upgrades) | `rows` | 10 | 10 | none |
| Verified fabrication subset (Verified fabrication subset) | `rows` | 6 | 6 | none |
| Racetrack S ranks (Racetrack S ranks) | `rows` | 12 | 12 | none |
| Firing range (Firing range) | `rows` | 28 | 28 | none |
| Ranked participation (Ranked participation) | `rows` | 4 | 4 | none |
| Premium delivery milestones (Premium delivery milestones) | `rows` | 4 | 80 | none |
| Story trophies (Story trophies) | `rows` | 15 | 15 | whole section |
| Other verified trophies (Other verified trophies) | `rows` | 42 | 42 | none |

## Sources

- [PowerPyx guide directory (reference for follow-up verification)](https://www.powerpyx.com/guides/): Follow-up reference for checking existing inventory; original source provenance unknown.

## Single-source items

None listed.

## Open questions

1. Original source URLs were not retained in accessible records. Source attribution and item-by-item verification are outstanding.
2. Schema migration only. Completeness, factual accuracy, platform availability and spoiler coverage were not re-researched; existing entries retained.
3. Repair reference added for navigation; original source provenance and item-level verification remain outstanding. general directory only; game-specific source still missing.

## Achievements

Hand-picked profile achievements in `data/games/death-stranding-directors-cut/achievements.ts`. Not yet reviewed by Jan.

| Name | Tier | Condition |
| ---- | ---- | --------- |
| Checklist complete | platinum | The whole game at 100% |
| Trophy collection complete | gold | At least 57 of { entryKind: "trophy" } (ladder "trophy") |
| Chip collection complete | gold | At least 56 of { entryKind: "chip" } (ladder "chip") |
| Star collection complete | gold | At least 36 of { entryKind: "star" } (ladder "star") |
| Challenge collection complete | gold | At least 32 of { entryKind: "challenge" } (ladder "challenge") |
| Structure collection complete | gold | At least 24 of { entryKind: "structure" } (ladder "structure") |
| Trophy milestone | silver | At least 28 of { entryKind: "trophy" } (ladder "trophy") |
| Chip milestone | silver | At least 28 of { entryKind: "chip" } (ladder "chip") |
| Star milestone | silver | At least 18 of { entryKind: "star" } (ladder "star") |
| Challenge milestone | silver | At least 16 of { entryKind: "challenge" } (ladder "challenge") |
| Structure milestone | silver | At least 12 of { entryKind: "structure" } (ladder "structure") |
