import { rmSync } from "node:fs";
import { join } from "node:path";

/**
 * `pnpm dev:fresh` runs this before `next dev`: it deletes Turbopack's dev
 * cache (`.next/dev`). A dev server left running for days slows to 10+ seconds
 * a page and its cache grows to hundreds of MB (2026-12-18); a fresh start
 * fixes it. Production builds don't use this folder.
 */
const dir = join(process.cwd(), ".next", "dev");
rmSync(dir, { recursive: true, force: true });
console.log("Cleared .next/dev");
