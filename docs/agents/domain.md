# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`CLAUDE.md`** at the repo root: project context, decisions made with Jan, known gotchas and the current build state.
- **`GLOSSARY.md`** at the repo root, if it exists.
- **`docs/decisions/`**: this repo's ADRs, named `YYYY-MM-DD-short-name.md`. Read the ones that touch the area you're about to work in.
- **`docs/spec.md`** for product behaviour, **`docs/data-model.md`** before game data, progress or the database, **`docs/themes.md`** before game page UI, and **`docs/games/<slug>.md`** before a specific game.

If `GLOSSARY.md` doesn't exist, **proceed silently**. Don't flag its absence; don't suggest creating it upfront. The `/domain-modeling` skill creates it lazily when terms actually get resolved.

## Layout: single-context

```
/
├── CLAUDE.md
├── GLOSSARY.md                 ← created when needed
└── docs/
    ├── spec.md
    ├── data-model.md
    ├── themes.md
    ├── games/<slug>.md
    └── decisions/
        ├── 2026-11-12-game-data-in-repo.md
        └── 2026-12-03-profile-achievements.md
```

New decisions go in `docs/decisions/YYYY-MM-DD-short-name.md` (not `docs/adr/`).

## Use the project's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term the project already uses: for example *trackable* (`check`, `pips`, `meter`), *entry*, *section*, *skin*, *theme*, *achievement*, *showcase*, *IGN*. If `GLOSSARY.md` exists, its definitions win. Don't drift to synonyms.

If the concept you need has no name yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag decision conflicts

If your output contradicts a decision in `docs/decisions/` or in CLAUDE.md's "Decisions" lists, surface it explicitly rather than silently overriding:

> _Contradicts 2026-11-12-game-data-in-repo, but worth reopening because…_
