/**
 * pnpm data:validate — validates every game in data/games/registry.ts.
 *
 * Zod-parses each game and art manifest, then checks IDs are unique across all
 * games, prefixes and slugs don't clash, every entry image is in the manifest,
 * and every manifest file exists in public/games/<slug>/. Also checks the
 * platinum hero framing (data/heroes.json) and the trophy images
 * (data/trophies/art.ts). Runs in pre-commit.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

import heroes from "../data/heroes.json";
import { registry } from "../data/games/registry";
import trophyArt from "../data/trophies/art";
import { heroCropProblems, trophyArtProblems, validateRegistry } from "../lib/games/validate";

const publicDir = join(__dirname, "..", "public");
const exists = (path: string) => existsSync(join(publicDir, path));
const problems = [...validateRegistry(registry, exists), ...heroCropProblems(heroes, registry), ...trophyArtProblems(trophyArt, exists)];

if (problems.length > 0) {
  console.error(`data:validate: ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`data:validate: ${registry.length} game(s) valid.`);
