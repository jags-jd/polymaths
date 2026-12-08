import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * saveProfileLook checks the look again on the server, whatever the form did
 * (#28: a failing accent is refused, never adjusted). Supabase is replaced by
 * a fake that records calls, as in tests/unit/lib/progress/actions.test.ts.
 */

type Call = { op: string; table: string; payload?: unknown; filters: [string, unknown][] };
const calls: Call[] = [];
let stored: unknown = {};

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
}));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => ({ id: "user-1" }), getMyProfile: async () => null }));
vi.mock("@/lib/progress/queries", () => ({ getPlayerProgressRows: async () => [] }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (table: string) => {
      const call: Call = { op: "select", table, filters: [] };
      const builder = {
        select: () => builder,
        update: (payload: unknown) => ((call.op = "update"), (call.payload = payload), builder),
        eq: (column: string, value: unknown) => (call.filters.push([column, value]), builder),
        maybeSingle: async () => (calls.push(call), { data: { theme: stored }, error: null }),
        then: (resolve: (r: unknown) => void) => {
          calls.push(call);
          resolve({ data: null, error: null });
        },
      };
      return builder;
    },
  }),
}));

const { saveProfileLook } = await import("@/app/(account)/settings/profile/actions");

const updates = () => calls.filter((c) => c.op === "update");

beforeEach(() => {
  calls.length = 0;
  stored = {};
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("saveProfileLook", () => {
  it("refuses an accent that fails the preset, says why, and writes nothing", async () => {
    // A pale mint on Super Mario World's cream cards.
    const result = await saveProfileLook({ preset: "smw", accentColor: "#7CE0C3" });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toMatch(/#7CE0C3 is too faint on the Super Mario World look .*needs 3:1/);
    expect(updates()).toHaveLength(0);
  });

  it("refuses a malformed accent and anything that isn't a look", async () => {
    for (const choice of [{ preset: "default", accentColor: "red" }, { preset: "default", accentColor: "#1F5C2E", css: "x" }, { preset: "vaporwave" }, "smw"]) {
      const result = await saveProfileLook(choice);
      expect(result.ok, JSON.stringify(choice)).toBe(false);
    }
    expect(updates()).toHaveLength(0);
  });

  it("saves an accent that passes, in capitals, for the player's own row", async () => {
    stored = { preset: "default", topEight: ["kiko_plays"] };
    expect(await saveProfileLook({ preset: "default", accentColor: "#1f5c2e" })).toEqual({ ok: true });
    expect(updates()).toEqual([
      { op: "update", table: "profiles", payload: { theme: { preset: "default", accentColor: "#1F5C2E", topEight: ["kiko_plays"] } }, filters: [["id", "user-1"]] },
    ]);
  });

  it("clearing the accent removes it", async () => {
    stored = { preset: "default", accentColor: "#1F5C2E" };
    expect(await saveProfileLook({ preset: "yoshi", accentColor: null })).toEqual({ ok: true });
    expect(updates()[0]!.payload).toEqual({ theme: { preset: "yoshi" } });
  });
});
