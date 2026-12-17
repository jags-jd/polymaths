# Only gold and platinum achievements show

**Date:** 2026-12-17 · **Decided by:** Jan

## Decision

- Players see only **gold** and **platinum** achievements: on profiles, in the automatic showcase, and in the showcase settings. One rule, `SHOWN_TIERS` in `lib/games/achievements.ts`.
- Bronze and silver are **hidden, not deleted**: they stay in each game's `achievements.ts`, and their IDs stay permanent. Showing them again is a one-line change.
- "Every achievement" (`{ all: true }`, Super Mario World and Yoshi's Crafted World) now means every **gold** achievement, so a player never needs something they can't see.

## Consequences

- A bronze or silver achievement a player had chosen disappears from their showcase (the saved row stays). A saved step of a ladder comes back as the gold step once that is earned.
- A player with no gold yet has an empty showcase.
- A game needs gold achievements to add anything to profiles besides its 100%. Donkey Kong Bananza, Death Stranding and Ratchet & Clank got real golds in place of the import's placeholders.
