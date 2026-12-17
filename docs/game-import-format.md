# Polymaths game import format

> Hand this whole file to the AI that researches a game. It must return **one JSON file** in this format.
> The import tool (`/dev/import` under `pnpm dev`) checks it against the same rules the site uses and refuses anything that breaks them.

Polymaths is a completionist's checklist site for video games. Players tick off everything in a game: levels, bosses, collectibles, quests, costumes, endings. This file describes the JSON for one game's checklist.

---

## Research rules (most important)

1. **Do not write anything from memory.** Every list must come from sources you actually read: the trophy/achievement list, the best wiki for the game, and a reputable guide site.
2. **Two sources agree:** include it.
3. **Only one source:** include it only if that source is strong (official, a major wiki, a major guide site), and list it in `research.singleSource`.
4. **Sources disagree:** pick one, and explain the conflict in `research.openQuestions`.
5. **You can't confirm it:** leave it out, and list it in `research.openQuestions`.
6. **Write names in the game's own words, notes in your own words.** Don't copy guide text.
7. **Mark spoilers** (`"spoiler": true`): late-game bosses, endings, post-game areas, story reveals, secret areas.
8. **Use game order:** sections and entries in the order a player meets them.

---

## Top level

```jsonc
{
  "slug": "hollow-example",            // URL name: lowercase words joined by dashes
  "title": "Hollow Example",           // full title as on the box
  "idPrefix": "hex-",                  // short, lowercase, ends with a dash; starts EVERY id in the file
  "publisher": "Example Studio",
  "platforms": ["PS5", "Switch", "PC"],
  "theme": "default",                  // keep "default" (clean white) unless Jan asked for the game's own look
                                       // (others: "nintendo", "souls", "square")
  "accent": "#3A7BD5",                 // optional, and only when Jan asked for one: a 6-digit hex colour
  "sections": [ ... ],                 // required, at least one
  "goals": [ ... ],                    // optional: whole-game goals (shown at the end)
  "stats": [ ... ],                    // required (can be []): summary tiles at the top
  "achievements": [ ... ],             // optional: profile badges (see below)

  // Import-only: used for the docs and the cover, not shown as checklist items.
  "cover": {
    "source": "https://en.wikipedia.org/wiki/File:Example_cover.jpg",  // page where the box art is
    "owner": "Example Studio",
    "alt": "Hollow Example cover art: a knight in a cave"
  },
  "research": {
    "edition": "Base game + 'Lost Shores' DLC, version 1.2",
    "sources": [
      { "title": "Hollow Example Wiki: Bosses", "url": "https://...", "usedFor": "Bosses section" }
    ],
    "singleSource": ["Charm of Echoes: only on the Fandom wiki"],
    "openQuestions": ["Sources disagree on 23 vs 24 relics; used 24 (wiki)."]
  }
}
```

**Themes:** `nintendo` for Nintendo-published games, `souls` for FromSoftware-style dark fantasy, `square` for Square Enix, `default` for everything else.

---

## Optional fields

**Leave out any optional field you have nothing for.** Never write an empty string (`"note": ""`), an empty list where one isn't asked for, or `"spoiler": false`: the import refuses empty text.

---

## IDs (read carefully)

Every section, group, entry, trackable, goal and achievement has an `id`.

- Lowercase letters and digits, words joined by single dashes: `hex-forgotten-crossroads`. No spaces, capitals, underscores or accents.
- Every ID starts with the `idPrefix`.
- Every ID is **unique across the whole file**: an entry and its trackable can't share an ID.
- Build IDs from names: entry `hex-false-knight`, its trackable `hex-boss-false-knight`.
- IDs are permanent once imported, so make them clean and descriptive.

---

## Sections

A section is one part of the game the way the game groups it: a world, chapter, region, or a category like "Bosses" or "Costumes".

```jsonc
{
  "id": "hex-bosses",
  "title": "Bosses",
  "label": "Lost Shores",     // optional small label, e.g. for DLC
  "layout": "gallery",        // "rows" | "cards" | "gallery"
  "spoiler": true,            // optional: the whole section is a spoiler
  "entries": [ ... ],         // at least one
  "extras": [ ... ]           // optional groups shown under the entries (see below)
}
```

**Layouts:**

| Layout | Use for | Looks like |
| --- | --- | --- |
| `rows` | Lists of one-tick things: missions, quests, endings, collectibles | A list, one line per entry |
| `cards` | Levels or courses with several things to do each | A card per entry with all its trackables |
| `gallery` | Things with a picture: bosses, costumes, weapons, creatures | A grid of tiles |

**Extras** (optional), a sub-group inside a section, such as the bosses of one chapter:

```jsonc
{ "id": "hex-ch1-bosses", "title": "Chapter 1 bosses", "layout": "gallery", "entries": [ ... ] }  // layout: "gallery" | "chips"
```

---

## Entries

An entry is one thing in the game: a level, a boss, a quest, a costume.

```jsonc
{
  "id": "hex-false-knight",
  "name": "False Knight",
  "kind": "boss",              // free word for what it is: "level", "boss", "quest", "costume", "ending"...
  "group": "Forgotten Crossroads",  // optional sub-heading; neighbouring entries with the same group sit together
  "note": "Optional. Found behind the breakable wall after the first bench.",  // optional, your own words
  "spoiler": true,             // optional
  "trackables": [ ... ]        // at least one
}
```

Use the same `kind` word for every entry of the same type: stats and achievements count by it. **`kind` says what the entry is** (`boss`, `fossil`, `mission`, `course`), never `check`, `pips` or `meter`: those are trackable kinds. Give different things different kinds, so each stat counts one kind of thing.

Don't add `image` or `icon` fields to entries: pictures are added by hand later, and tiles show a placeholder until then.

---

## Trackables: exactly three kinds

A trackable is something the player ticks. **There are only three kinds. Don't invent others.** If something doesn't fit, leave it out and say why in `research.openQuestions`.

| Kind | Use when | Example |
| --- | --- | --- |
| `check` | One thing, done or not | Boss defeated, quest completed, secret exit found |
| `pips` | 2–30 separate things in one place, each ticked on its own | 5 hidden coins in a level |
| `meter` | One number the player reaches, 2–999 | 14 of 20 red coins, 30 of 30 seeds |

```jsonc
{ "id": "hex-boss-false-knight", "kind": "check", "label": "Defeated", "icon": "boss" }
{ "id": "hex-crossroads-grubs",  "kind": "pips",  "label": "Grubs",    "icon": "tick", "count": 5 }
{ "id": "hex-mask-shards",       "kind": "meter", "label": "Mask shards", "icon": "star", "max": 16 }
```

Optional on any trackable: `"spoiler": true`, `"group": "Hard mode"` (a sub-heading on the card).

**`label`** is what the tick means: "Defeated", "Completed", "Cleared", "Secret exit", "Found".

**`icon`** must be one of these (anything else shows a plain tick):

```
tick, coins, pup, stopwatch, craft, sprout, score, challenge, costume, star, mission,
boss, ending, story, quest, request, can, fish, camp, trophy, upgrade, combat,
legendary, ash, armor, map, tear, memory, pouch, scadutree, revered-ash, hard, disc,
weapon, summon, manuscript, dress, colosseum, condor, flyer, box, intel, minigame,
extra, flower, red-coin, heart
```

If the game has a **platinum trophy**, add it as a `check` with `"icon": "trophy"` (in a "Trophies" or "Whole game" section, or in `goals`).

---

## Goals (optional)

Whole-game goals, shown at the end. They're entries like any other. A goal can **tick itself** when the player finishes everything it points at:

```jsonc
{
  "id": "hex-goal-all-bosses",
  "name": "Every boss defeated",
  "kind": "goal",
  "trackables": [{
    "id": "hex-goal-all-bosses-done", "kind": "check", "label": "Done", "icon": "trophy",
    "auto": { "match": { "entryKind": "boss" }, "unit": "bosses" }
  }]
}
```

**If a goal means "all of something" that the checklist already tracks** (every boss, every gem mission), give it `auto` so it ticks itself; don't make the player tick it by hand.

`auto.match` uses the filters below. Optional `auto.section` (a section ID) looks only inside that section. Optional `auto.count: "units"` counts each pip separately (e.g. every coin). Only goals may use `auto`.

---

## Stats (summary tiles)

3–5 tiles at the top of the page, such as "Bosses 12/30".

```jsonc
{ "label": "Bosses", "match": { "entryKind": "boss" }, "count": "completed" }
{ "label": "Grubs",  "match": { "icon": "tick", "trackableKind": "pips" }, "count": "units" }
{ "label": "Areas",  "match": { "section": true }, "count": "completed" }
```

**Match filters** (give at least one; all must hold):

- `entryKind`: the entry's `kind`
- `icon`: the trackable's `icon`
- `trackableKind`: `"check"`, `"pips"` or `"meter"`
- `idSuffix`: the trackable ID ends with this text

`count`: `"completed"` counts finished trackables; `"units"` counts each pip and each finished check. `{ "section": true }` counts finished sections (only with `"completed"`).

---

## Achievements (optional, recommended)

5–10 **gold** badges a player can show on their profile, plus platinum for 100%. Pick the ones a completionist would be proud of, **hardest first**, with names and counts from the game ("All 102 gems", not "Gem collection complete"). Only gold and platinum are shown on the site; bronze and silver are accepted but hidden.

```jsonc
{ "id": "hex-ach-100", "name": "Hollow Example 100%", "tier": "platinum", "why": "Everything", "badge": "crown", "when": { "complete": true } }
{ "id": "hex-ach-false-knight", "name": "False Knight felled", "tier": "gold", "why": "The hardest boss", "badge": "skull", "when": { "done": "hex-false-knight" } }
{ "id": "hex-ach-20-bosses", "name": "All 20 bosses", "tier": "gold", "badge": "skull", "when": { "count": { "match": { "entryKind": "boss" } }, "atLeast": 20, "ladder": "bosses" } }
{ "id": "hex-ach-lost-shores", "name": "Reached the Lost Shores", "tier": "gold", "badge": "map", "when": { "reached": { "section": "hex-lost-shores" } } }
```

- `tier`: `gold` or `platinum` (`bronze` and `silver` are hidden)
- `why`: optional short line under the name
- `badge`: one of `crown, skull, swords, flag, shield, star, flower, suit, seed, exit, credits, coin, gem, book, music, key, heart, trophy, map, fish`
- `when`, exactly one of:
  - `{ "done": "<entry, trackable or goal id>" }`: that thing is finished
  - `{ "count": { "match": {...}, "section": "<optional section id>", "count": "units" | "completed" }, "atLeast": N, "ladder": "<optional name>" }`: N of something. Steps of one ladder (10 / 20 / all bosses) share a `ladder` name, and only the highest one shows.
  - `{ "reached": { "section": "<section id>", "group": "<optional entry group>" } }`: at least one tick in that section
  - `{ "complete": true }`: 100%
  - `{ "all": true }`: every gold achievement (only in games without a platinum trophy)
- **Platinum** is only allowed for `complete`, `all`, or `done` on the game's platinum-trophy check.

---

## Checklist before you return the file

- [ ] Valid JSON (no comments, no trailing commas)
- [ ] Every ID starts with `idPrefix`, is lowercase-with-dashes, and is unique
- [ ] Only `check`, `pips` (2–30) and `meter` (2–999)
- [ ] Every `icon` and `badge` comes from the lists above
- [ ] Every ID an achievement or goal points at exists
- [ ] Spoilers marked
- [ ] Every list has its sources in `research.sources`; doubts are in `singleSource` / `openQuestions`
- [ ] At the end of your reply (outside the JSON), give the count of entries per section
