/**
 * The "Push to live" tool's rules (/dev/publish, Jan 2026-12-17): what one
 * press does with the working copy. Pure, so it can be unit-tested; the git
 * and gh calls are in app/dev/publish/actions.ts.
 *
 * One press: commit what's changed → push the branch → open (or reuse) its
 * pull request → merge it into `main`, which Vercel deploys to production.
 * "Preview first" stops at the pull request.
 */

export type ChangedFile = { path: string; status: string };

export type PullRequest = { number: number; url: string; state: "OPEN" | "MERGED" | "CLOSED" };

export type PublishState = {
  /** The current branch; "HEAD" when detached. */
  branch: string;
  /** Uncommitted changes, from `git status`, `.claude/` already left out. */
  changes: ChangedFile[];
  /** Commits on this branch that `origin/main` doesn't have. */
  ahead: number;
  /** Files those commits change (`origin/main...HEAD`). */
  committedFiles: string[];
  /** This branch's latest pull request, if it has one. */
  pr: PullRequest | null;
};

export type PublishOptions = { previewFirst: boolean; migrationsPushed: boolean };

export type PublishPlan =
  | { ok: false; reason: string }
  | { ok: true; newBranch: boolean; commit: boolean; openPr: boolean; merge: boolean };

/** Never committed by the tool: Claude Code's own local settings and worktrees. */
export function isLeftOut(path: string): boolean {
  return path === ".claude" || path.startsWith(".claude/");
}

/** Files that may hold secrets. `.gitignore` covers most; this is the second lock. */
export function looksSecret(path: string): boolean {
  const name = path.split("/").pop() ?? path;
  if (name === ".env.example") return false;
  return name.startsWith(".env") || /\.(pem|key|p12|pfx)$/i.test(name) || /credentials|settings\.local\.json$/i.test(name);
}

export function isMigration(path: string): boolean {
  return path.startsWith("supabase/migrations/");
}

/**
 * Parses `git status --porcelain=v1 -z --untracked-files=all`. Each record is
 * "XY path\0"; a rename or copy adds "\0old path" after it.
 */
export function parseStatus(raw: string): ChangedFile[] {
  const parts = raw.split("\0");
  const files: ChangedFile[] = [];
  for (let i = 0; i < parts.length; i++) {
    const record = parts[i];
    if (record.length < 4) continue;
    const status = record.slice(0, 2);
    files.push({ status: status.trim(), path: record.slice(3) });
    if (status[0] === "R" || status[0] === "C") i++; // skip the old path
  }
  return files.filter((f) => !isLeftOut(f.path));
}

/** The branch a press makes when it can't use the current one: `update/2026-12-17-1350`. */
export function branchName(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `update/${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
}

/**
 * A commit message from the files: `content(elden-ring): update from the dev
 * tools` when every file belongs to games, otherwise a general one.
 */
export function defaultMessage(paths: string[]): string {
  if (paths.length === 0) return "";
  const slugs = new Set<string>();
  let allGames = true;
  for (const path of paths) {
    const match = /^(?:data|public)\/games\/([^/]+)\//.exec(path);
    if (match) slugs.add(match[1]);
    else allGames = false;
  }
  if (!allGames || slugs.size === 0) return "chore: update from the dev tools";
  const list = [...slugs].sort();
  const scope = list.length <= 3 ? list.join(", ") : `${list.slice(0, 3).join(", ")} +${list.length - 3} more`;
  return `content(${scope}): update from the dev tools`;
}

/** What a press will do, or why it can't. */
export function planPublish(state: PublishState, options: PublishOptions): PublishPlan {
  const secrets = state.changes.filter((f) => looksSecret(f.path));
  if (secrets.length > 0) {
    return { ok: false, reason: `These look like secrets and are never pushed: ${secrets.map((f) => f.path).join(", ")}. Move them out of the project or add them to .gitignore.` };
  }

  const commit = state.changes.length > 0;
  const hasOpenPr = state.pr?.state === "OPEN";
  if (!commit && state.ahead === 0) {
    return { ok: false, reason: "Nothing to push: no changes and no commits that main doesn't have." };
  }
  if (state.pr?.state === "CLOSED") {
    return { ok: false, reason: `This branch's pull request #${state.pr.number} was closed without merging. Switch to another branch first.` };
  }

  const migrations = [...state.changes.map((f) => f.path), ...state.committedFiles].filter(isMigration);
  if (migrations.length > 0 && !options.migrationsPushed) {
    return {
      ok: false,
      reason: `This changes the database (${[...new Set(migrations)].join(", ")}). Run pnpm db:push:staging and pnpm db:push:prod first, then tick "I've pushed the database changes".`,
    };
  }

  // main, a detached HEAD, or a branch whose pull request is already merged:
  // start a new branch where we are, so nothing is lost.
  const newBranch = state.branch === "main" || state.branch === "HEAD" || state.pr?.state === "MERGED";
  return { ok: true, newBranch, commit, openPr: newBranch || !hasOpenPr, merge: !options.previewFirst };
}
