import { describe, expect, it } from "vitest";

import { branchName, defaultMessage, looksSecret, parseStatus, planPublish, type PublishState } from "@/lib/dev/publish";

const state = (over: Partial<PublishState> = {}): PublishState => ({
  branch: "feature/x",
  changes: [],
  ahead: 0,
  committedFiles: [],
  pr: null,
  ...over,
});
const live = { previewFirst: false, migrationsPushed: false };
const file = (path: string) => ({ path, status: "M" });

describe("push to live", () => {
  it("parses git status, skipping rename sources and Claude's local folder", () => {
    const raw = [" M CLAUDE.md", "?? public/games/x/a b.webp", "R  new.ts", "old.ts", "?? .claude/settings.local.json", ""].join("\0");
    expect(parseStatus(raw)).toEqual([
      { status: "M", path: "CLAUDE.md" },
      { status: "??", path: "public/games/x/a b.webp" },
      { status: "R", path: "new.ts" },
    ]);
  });

  it("spots files that may hold secrets", () => {
    expect(looksSecret(".env.local")).toBe(true);
    expect(looksSecret("keys/server.pem")).toBe(true);
    expect(looksSecret("x/settings.local.json")).toBe(true);
    expect(looksSecret(".env.example")).toBe(false);
    expect(looksSecret("data/games/elden-ring/art.ts")).toBe(false);
  });

  it("names the commit after the games it touches", () => {
    expect(defaultMessage(["data/games/elden-ring/art.ts", "public/games/elden-ring/card-1.webp"])).toBe("content(elden-ring): update from the dev tools");
    expect(defaultMessage(["data/games/a/x", "data/games/b/x", "data/games/c/x", "data/games/d/x"])).toBe("content(a, b, c +1 more): update from the dev tools");
    expect(defaultMessage(["data/games/a/x", "CLAUDE.md"])).toBe("chore: update from the dev tools");
    expect(defaultMessage([])).toBe("");
  });

  it("makes a dated branch name", () => {
    expect(branchName(new Date(2026, 11, 7, 9, 5))).toBe("update/2026-12-07-0905");
  });

  it("commits, opens a pull request and merges", () => {
    expect(planPublish(state({ changes: [file("a.ts")] }), live)).toEqual({ ok: true, newBranch: false, commit: true, openPr: true, merge: true });
  });

  it("stops at the pull request with Preview first, and reuses an open one", () => {
    const pr = { number: 7, url: "u", state: "OPEN" as const };
    expect(planPublish(state({ ahead: 2, pr }), { ...live, previewFirst: true })).toEqual({ ok: true, newBranch: false, commit: false, openPr: false, merge: false });
  });

  it("starts a new branch on main or after the branch's pull request merged", () => {
    expect(planPublish(state({ branch: "main", changes: [file("a.ts")] }), live)).toMatchObject({ ok: true, newBranch: true, openPr: true });
    const merged = { number: 7, url: "u", state: "MERGED" as const };
    expect(planPublish(state({ changes: [file("a.ts")], pr: merged }), live)).toMatchObject({ ok: true, newBranch: true, openPr: true });
  });

  it("refuses when there's nothing to push, a secret, a closed pull request or an unpushed migration", () => {
    expect(planPublish(state(), live).ok).toBe(false);
    expect(planPublish(state({ changes: [file(".env.local")] }), live).ok).toBe(false);
    expect(planPublish(state({ ahead: 1, pr: { number: 3, url: "u", state: "CLOSED" } }), live).ok).toBe(false);
    const migration = state({ ahead: 1, committedFiles: ["supabase/migrations/2026_x.sql"] });
    expect(planPublish(migration, live)).toMatchObject({ ok: false, reason: expect.stringContaining("db:push:prod") });
    expect(planPublish(migration, { ...live, migrationsPushed: true }).ok).toBe(true);
  });
});
