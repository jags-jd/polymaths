"use server";

import { execFile } from "node:child_process";

import { branchName, parseStatus, planPublish, type PublishOptions, type PublishState, type PullRequest } from "@/lib/dev/publish";

/** Production, deployed by Vercel from `main`. */
const LIVE_URL = "https://polymaths-zbmo.vercel.app";

export type PublishStatus =
  | { ok: true; state: PublishState; behind: number; liveUrl: string }
  | { ok: false; problems: string[] };

export type StepLog = { label: string; ok: boolean; output?: string };

export type PublishResult = { ok: boolean; steps: StepLog[]; prUrl?: string; merged?: boolean; liveUrl: string };

type Run = { ok: boolean; out: string };

/** Runs git or gh in the project folder, without a shell (arguments are never parsed). */
function run(cmd: "git" | "gh", args: string[], timeout = 120_000): Promise<Run> {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd: process.cwd(), timeout, maxBuffer: 16 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) => {
      const out = [stdout, stderr].filter((s) => s.trim()).join("\n").trim();
      resolve({ ok: !error, out: out || (error ? error.message : "") });
    });
  });
}

const devOnly = () => process.env.NODE_ENV === "development";

async function readState(): Promise<{ state: PublishState; behind: number } | { problem: string }> {
  const fetched = await run("git", ["fetch", "--quiet", "origin", "main"]);
  if (!fetched.ok) return { problem: `Couldn't reach GitHub: ${fetched.out}` };

  const [branch, status, counts, files] = await Promise.all([
    run("git", ["rev-parse", "--abbrev-ref", "HEAD"]),
    run("git", ["status", "--porcelain=v1", "-z", "--untracked-files=all"]),
    run("git", ["rev-list", "--left-right", "--count", "origin/main...HEAD"]),
    run("git", ["diff", "--name-only", "origin/main...HEAD"]),
  ]);
  if (!branch.ok || !status.ok || !counts.ok) return { problem: [branch, status, counts].find((r) => !r.ok)!.out };

  const name = branch.out.trim();
  const [behind, ahead] = counts.out.trim().split(/\s+/).map(Number);
  let pr: PullRequest | null = null;
  if (name !== "main" && name !== "HEAD") {
    const list = await run("gh", ["pr", "list", "--head", name, "--state", "all", "--limit", "1", "--json", "number,url,state"]);
    if (!list.ok) return { problem: `Couldn't ask GitHub about pull requests (is gh signed in?): ${list.out}` };
    pr = (JSON.parse(list.out || "[]") as PullRequest[])[0] ?? null;
  }

  return {
    behind: behind ?? 0,
    state: {
      branch: name,
      changes: parseStatus(status.out),
      ahead: ahead ?? 0,
      committedFiles: files.ok ? files.out.split("\n").filter(Boolean) : [],
      pr,
    },
  };
}

/** What's waiting to go live: the page shows it before you press the button. */
export async function getPublishStatus(): Promise<PublishStatus> {
  if (!devOnly()) return { ok: false, problems: ["Push to live only works under pnpm dev."] };
  const read = await readState();
  if ("problem" in read) return { ok: false, problems: [read.problem] };
  return { ok: true, ...read, liveUrl: LIVE_URL };
}

/**
 * The button: commit → push → pull request → merge into main (Vercel then
 * deploys). Stops at the first step that fails and says why; the pre-commit
 * checks (lint, typecheck, unit tests, data:validate) run on the commit.
 * Rules in lib/dev/publish.ts.
 */
export async function publish(input: { message: string } & PublishOptions): Promise<PublishResult> {
  const steps: StepLog[] = [];
  const done = (ok: boolean, extra: Partial<PublishResult> = {}): PublishResult => ({ ok, steps, liveUrl: LIVE_URL, ...extra });
  const step = async (label: string, cmd: "git" | "gh", args: string[], timeout?: number) => {
    const result = await run(cmd, args, timeout);
    steps.push({ label, ok: result.ok, output: result.out || undefined });
    return result;
  };

  if (!devOnly()) return done(false, { steps: [{ label: "Push to live only works under pnpm dev.", ok: false }] });

  const read = await readState();
  if ("problem" in read) return done(false, { steps: [{ label: read.problem, ok: false }] });
  const { state } = read;

  const plan = planPublish(state, { previewFirst: input.previewFirst, migrationsPushed: input.migrationsPushed });
  if (!plan.ok) return done(false, { steps: [{ label: plan.reason, ok: false }] });

  const message = input.message.trim();
  if (plan.commit && !message) return done(false, { steps: [{ label: "Write a short description of the change first.", ok: false }] });

  let branch = state.branch;
  if (plan.newBranch) {
    branch = branchName(new Date());
    if (!(await step(`New branch ${branch}`, "git", ["switch", "-c", branch])).ok) return done(false);
  }

  if (plan.commit) {
    // Everything changed, except Claude Code's local folder.
    if (!(await step("Stage the changes", "git", ["add", "--all", "--", ".", ":(exclude).claude"])).ok) return done(false);
    const commit = await step("Commit (runs lint, typecheck, tests, data:validate)", "git", ["commit", "-m", message], 600_000);
    if (!commit.ok) {
      await run("git", ["reset", "--quiet"]); // unstage, so the working copy looks as it did
      return done(false);
    }
  }

  if (!(await step(`Push ${branch} to GitHub`, "git", ["push", "--set-upstream", "origin", branch])).ok) return done(false);

  let prUrl = plan.newBranch ? undefined : state.pr?.state === "OPEN" ? state.pr.url : undefined;
  if (!prUrl) {
    const log = await run("git", ["log", "--format=- %s", "origin/main..HEAD"]);
    const title = message || branch;
    const created = await step("Open a pull request", "gh", ["pr", "create", "--base", "main", "--head", branch, "--title", title, "--body", `Pushed from /dev/publish.\n\n${log.out}`]);
    if (!created.ok) return done(false);
    prUrl = created.out.split("\n").find((line) => line.startsWith("https://"))?.trim();
  }

  if (!plan.merge) return done(true, { prUrl, merged: false });

  if (!(await step("Merge into main (Vercel deploys it)", "gh", ["pr", "merge", prUrl ?? branch, "--merge"])).ok) return done(false, { prUrl });

  // Start the next round from the new main. Not a failure if it can't.
  const back = await run("git", ["switch", "main"]);
  const pulled = back.ok ? await run("git", ["pull", "--ff-only", "--quiet", "origin", "main"]) : back;
  steps.push({ label: pulled.ok ? "Back on main, up to date" : "Couldn't switch back to an up-to-date main (not a problem for the deploy)", ok: true, output: pulled.ok ? undefined : pulled.out });

  return done(true, { prUrl, merged: true });
}
