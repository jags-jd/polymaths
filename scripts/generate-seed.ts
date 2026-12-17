/**
 * pnpm db:seed:generate — writes supabase/seed.sql: five fake players with
 * profiles and progress, for LOCAL development only (`pnpm db:reset` loads it).
 *
 * Progress is generated from the real game data, so every item ID is valid.
 * It's deterministic (seeded random), so re-running it only changes the file
 * when the players below or the game data change. Players fill a game roughly
 * in order (early content done, later content patchy), like a real save.
 *
 * Seed players can't sign in (no password, no identity). To see a profile as
 * its owner, sign in with your own account.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { games } from "../data/games/registry";
import { pipId } from "../lib/games/ids";
import { earnedAchievements } from "../lib/games/achievements";
import { getCard } from "../lib/games/load";
import { sectionTrackables, toProgressMap } from "../lib/games/progress";
import type { Game } from "../lib/games/schema";
import { showcasePart } from "../lib/profiles/showcase";
import { profileLookInputSchema, type ProfileLookInput } from "../lib/profiles/theme";

type SeedPlayer = {
  n: number;
  ign: string;
  displayName: string;
  bio: string;
  joined: string;
  /** Rough share of each game's units to tick (1 = everything). */
  games: Record<string, number>;
  /** A chosen showcase (achievement IDs, featured first); none = the default. Each must be earned. */
  showcase?: { featured: string[]; shelf: string[] };
  /** The profile's look (`profiles.theme`); none = the default. Checked against the schema. */
  theme?: ProfileLookInput;
};

// Kiko matches docs/design/profile.html. The others cover the edge cases:
// one game, a long display name, no bio, a finished big game, nothing started,
// a non-default profile look.
const PLAYERS: SeedPlayer[] = [
  {
    n: 1,
    ign: "kiko_plays",
    displayName: "Kiko",
    bio: "Completionist since the SNES. Every exit, every Dragon Coin, every Golden Seed.\nCurrently: Elden Ring, one boss at a time.",
    joined: "2026-11-03T09:12:00Z",
    games: { "super-mario-world": 1, "elden-ring": 0.62, "stellar-blade": 0.55, "yoshis-crafted-world": 0.41 },
  },
  {
    n: 2,
    ign: "sam_ito",
    displayName: "Sam Ito",
    bio: "Midgar tourist. Will do every side quest twice.",
    joined: "2026-11-10T18:40:00Z",
    games: { "final-fantasy-vii-remake-intergrade": 0.86 },
    // A profile in the Player card look.
    theme: { preset: "card" },
  },
  {
    n: 3,
    ign: "quill",
    displayName: "Professor Quillsworth the Completionist",
    bio: "",
    joined: "2026-11-21T07:05:00Z",
    games: { "elden-ring": 1, "yoshis-crafted-world": 1, "super-mario-world": 1, "stellar-blade": 0.3, "final-fantasy-vii-remake-intergrade": 0.05 },
    // A chosen showcase: four platinums in the carousel, and a hand-picked shelf of
    // gold cards (some of Super Mario World's, in Quill's order, spoilers included).
    showcase: {
      featured: ["er-ach-100-percent", "ycw-ach-100-percent", "er-ach-platinum-trophy", "ycw-ach-every-achievement"],
      shelf: ["smw-ach-special-zone-cleared", "smw-ach-exits-96", "smw-ach-bowser-both-doors", "smw-ach-star-world-cleared"],
    },
  },
  {
    n: 4,
    ign: "momo_tanuki",
    displayName: "Momo",
    bio: "Here for the costumes.",
    joined: "2026-11-28T12:00:00Z",
    games: { "yoshis-crafted-world": 0.74, "super-mario-world": 0.3 },
    // A profile in the Sticker sheet look (it was Yoshi until that look was hidden, 2026-12-17).
    theme: { preset: "stickers" },
  },
  {
    n: 5,
    ign: "fresh_start",
    displayName: "Fresh",
    bio: "Just signed up!",
    joined: "2026-12-02T20:30:00Z",
    games: {},
  },
];

/** mulberry32: small, fast, deterministic. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

type Row = { item_id: string; value: number };

/** Every unit in game order (section trackables, then non-automatic goals), as the row that ticks it. */
function unitRows(game: Game): { rows: Row[]; meterMax: number | null }[] {
  const units: { rows: Row[]; meterMax: number | null }[] = [];
  const add = (t: (typeof game.sections)[number]["entries"][number]["trackables"][number]) => {
    if (t.retired) return;
    if (t.kind === "check") {
      if (!t.auto) units.push({ rows: [{ item_id: t.id, value: 1 }], meterMax: null });
    } else if (t.kind === "pips") {
      for (let n = 1; n <= t.count; n++) units.push({ rows: [{ item_id: pipId(t.id, n), value: 1 }], meterMax: null });
    } else {
      units.push({ rows: [{ item_id: t.id, value: t.max }], meterMax: t.max });
    }
  };
  for (const { entry, trackable } of sectionTrackables(game)) if (!entry.retired) add(trackable);
  for (const entry of game.goals ?? []) if (!entry.retired) entry.trackables.forEach(add);
  return units;
}

function playerRows(player: SeedPlayer, game: Game, share: number): Row[] {
  const rand = random(hash(`${player.ign}:${game.slug}`));
  const units = unitRows(game);
  const rows: Row[] = [];
  units.forEach((unit, i) => {
    // Done if early enough, with some gaps; a few stragglers later on.
    const position = i / units.length;
    const done = share >= 1 || (position < share * 1.08 ? rand() < 0.93 : rand() < 0.03);
    if (done) rows.push(...unit.rows);
    else if (unit.meterMax !== null && unit.meterMax > 1 && rand() < 0.4) {
      rows.push({ item_id: unit.rows[0].item_id, value: 1 + Math.floor(rand() * (unit.meterMax - 1)) });
    }
  });
  return rows;
}

const sql = (s: string) => `'${s.replaceAll("'", "''")}'`;
const userId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const out: string[] = [
  "-- LOCAL development seed: five fake players. Loaded by `pnpm db:reset`.",
  "-- GENERATED by scripts/generate-seed.ts (`pnpm db:seed:generate`). Don't edit by hand.",
  "-- Seed players have no password or identity, so nobody can sign in as them.",
  "",
  "insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,",
  "  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,",
  "  confirmation_token, recovery_token, email_change, email_change_token_new)",
  "values",
  PLAYERS.map(
    (p) =>
      `  ('00000000-0000-0000-0000-000000000000', '${userId(p.n)}', 'authenticated', 'authenticated', ${sql(`${p.ign}@seed.polymaths.test`)}, '', ${sql(p.joined)},` +
      ` '{"provider":"email","providers":["email"]}', ${sql(JSON.stringify({ full_name: p.displayName }))}, ${sql(p.joined)}, ${sql(p.joined)}, '', '', '', '')`,
  ).join(",\n") + ";",
  "",
  "insert into public.profiles (id, display_name, ign, bio, theme, created_at, updated_at)",
  "values",
  PLAYERS.map(
    (p) =>
      `  ('${userId(p.n)}', ${sql(p.displayName)}, ${sql(p.ign)}, ${sql(p.bio)}, ${sql(JSON.stringify(p.theme ? profileLookInputSchema.parse(p.theme) : {}))}, ${sql(p.joined)}, ${sql(p.joined)})`,
  ).join(",\n") + ";",
];

const CHUNK = 500;
for (const player of PLAYERS) {
  let day = 0;
  for (const [slug, share] of Object.entries(player.games)) {
    const game = games.find((g) => g.slug === slug);
    if (!game) throw new Error(`Unknown game ${slug} for ${player.ign}`);
    const rows = playerRows(player, game, share);
    // Each game last played on a different day, so "most recently played" differs.
    const playedAt = new Date(Date.parse("2026-12-01T20:00:00Z") - day++ * 86_400_000).toISOString();
    out.push("", `-- ${player.displayName}: ${game.title}, ${rows.length} rows`);
    for (let i = 0; i < rows.length; i += CHUNK) {
      out.push(
        "insert into public.progress (user_id, game_slug, item_id, value, updated_at)",
        "values",
        rows
          .slice(i, i + CHUNK)
          .map((r) => `  ('${userId(player.n)}', '${slug}', ${sql(r.item_id)}, ${r.value}, '${playedAt}')`)
          .join(",\n") + ";",
      );
    }
  }
}

// Chosen showcases, checked against the seed's own progress so the seed never pins what isn't earned.
for (const player of PLAYERS) {
  if (!player.showcase) continue;
  const earned = new Set(
    Object.entries(player.games).flatMap(([slug, share]) => {
      const game = games.find((g) => g.slug === slug)!;
      const progress = toProgressMap(playerRows(player, game, share));
      // Any step of an earned ladder counts as earned (it shows as the highest step).
      return earnedAchievements(game, progress).flatMap((a) => {
        const ladder = "count" in a.when ? a.when.ladder : undefined;
        return ladder ? (game.achievements ?? []).filter((b) => "count" in b.when && b.when.ladder === ladder).map((b) => b.id) : [a.id];
      });
    }),
  );
  const ids = [...player.showcase.featured, ...player.showcase.shelf];
  for (const id of ids) if (!earned.has(id)) throw new Error(`${player.ign} hasn't earned showcase achievement ${id}`);
  // Featured: platinums only; the shelf: golds with a card only (docs/decisions/2026-12-17-gold-card-shelf.md).
  for (const id of ids) {
    const game = games.find((g) => g.achievements?.some((a) => a.id === id))!;
    const part = showcasePart(game, game.achievements!.find((a) => a.id === id)!, getCard);
    const wanted = player.showcase.featured.includes(id) ? "featured" : "shelf";
    if (part !== wanted) throw new Error(`${player.ign}'s showcase achievement ${id} can't go in ${wanted}`);
  }
  out.push(
    "",
    `-- ${player.displayName}: chosen showcase`,
    "insert into public.showcase (user_id, achievement_id, position, featured)",
    "values",
    ids.map((id, i) => `  ('${userId(player.n)}', ${sql(id)}, ${i + 1}, ${i < player.showcase!.featured.length})`).join(",\n") + ";",
  );
}

const file = join(__dirname, "..", "supabase", "seed.sql");
writeFileSync(file, out.join("\n") + "\n");
console.log(`Wrote ${file}`);
