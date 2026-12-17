import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * saveProfileLook checks the look again on the server, whatever the form did
 * (only the pickable looks, nothing but the look and the order). Supabase is replaced by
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
  it("refuses a hidden look, the old accent, background and font, and anything that isn't a look; writes nothing", async () => {
    for (const choice of [{ preset: "smw" }, { preset: "souls" }, { preset: "default", accentColor: "#1F5C2E" }, { preset: "yoshi" }, { preset: "card", background: "dots" }, { preset: "card", font: "serif" }, { preset: "default", sectionOrder: ["bio", "games"] }, { preset: "vaporwave" }, "card"]) {
      const result = await saveProfileLook(choice);
      expect(result.ok, JSON.stringify(choice)).toBe(false);
    }
    expect(updates()).toHaveLength(0);
  });

  it("saves the look and order for the player's own row, keeping other stored keys", async () => {
    stored = { preset: "souls", accentColor: "#C9A25A", topEight: ["kiko_plays"] };
    expect(await saveProfileLook({ preset: "stickers", sectionOrder: ["games", "showcase"] })).toEqual({ ok: true });
    expect(updates()).toEqual([
      {
        op: "update",
        table: "profiles",
        payload: { theme: { preset: "stickers", sectionOrder: ["games", "showcase"], accentColor: "#C9A25A", topEight: ["kiko_plays"] } },
        filters: [["id", "user-1"]],
      },
    ]);
  });
});
