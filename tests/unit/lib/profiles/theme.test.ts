import { describe, expect, it } from "vitest";

import {
  isPickablePreset,
  mergeProfileTheme,
  normalizeSectionOrder,
  parseProfileTheme,
  PICKABLE_PRESETS,
  PROFILE_PRESET_NAMES,
  PROFILE_PRESETS,
  PROFILE_SECTION_NAMES,
  PROFILE_SECTIONS,
  profileLookInputSchema,
} from "@/lib/profiles/theme";

const DEFAULT_ORDER = ["showcase", "games"];
const DEFAULT_THEME = { preset: "default", sectionOrder: DEFAULT_ORDER };
const HIDDEN = PROFILE_PRESETS.filter((p) => !isPickablePreset(p));

describe("pickable looks (Jan, 2026-12-17)", () => {
  it("are the three paper looks, Big type first; the game looks (Yoshi too) stay in the code, hidden", () => {
    expect(PICKABLE_PRESETS).toEqual(["default", "card", "stickers"]);
    expect(PROFILE_PRESET_NAMES.default).toBe("Big type");
    expect(HIDDEN).toEqual(["smw", "yoshi", "stellar", "souls", "square"]);
  });
});

describe("parseProfileTheme (reading what's stored)", () => {
  it("reads an empty or missing theme as the default preset", () => {
    expect(parseProfileTheme({})).toEqual(DEFAULT_THEME);
    expect(parseProfileTheme(null)).toEqual(DEFAULT_THEME);
    expect(parseProfileTheme(undefined)).toEqual(DEFAULT_THEME);
  });

  it("reads a saved pickable preset", () => {
    expect(parseProfileTheme({ preset: "card" })).toEqual({ preset: "card", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme({ preset: "stickers" })).toEqual({ preset: "stickers", sectionOrder: DEFAULT_ORDER });
  });

  it.each(HIDDEN)("reads the hidden %s look as the default, keeping the order", (preset) => {
    expect(parseProfileTheme({ preset, sectionOrder: ["games"] })).toEqual({ preset: "default", sectionOrder: ["games", "showcase"] });
  });

  it("never fails on junk: unknown presets, wrong types, arrays, strings", () => {
    for (const junk of [{ preset: "vaporwave" }, { preset: 3 }, { preset: "CARD" }, ["card"], "card"]) expect(parseProfileTheme(junk)).toEqual(DEFAULT_THEME);
  });

  it("ignores the accent, background and font players could pick until 2026-12-08, and keys it doesn't know", () => {
    expect(parseProfileTheme({ preset: "card", accentColor: "#1F5C2E", background: "stars", font: "pixel", topEight: ["kiko_plays"], css: "body{}" })).toEqual({
      preset: "card",
      sectionOrder: DEFAULT_ORDER,
    });
  });
});

describe("profileLookInputSchema (saving from settings)", () => {
  it("accepts the pickable presets", () => {
    for (const preset of PICKABLE_PRESETS) expect(profileLookInputSchema.parse({ preset })).toEqual({ preset });
  });

  it("refuses hidden and unknown presets and extra keys (the old accent, background and font too)", () => {
    for (const preset of HIDDEN) expect(profileLookInputSchema.safeParse({ preset }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "vaporwave" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({}).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "card", css: "body{}" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "card", accentColor: "#1F5C2E" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "card", background: "dots" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "card", font: "serif" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse("card").success).toBe(false);
  });
});

describe("mergeProfileTheme", () => {
  it("puts the choice on top of what's stored and keeps keys it doesn't know", () => {
    expect(mergeProfileTheme({ preset: "default", topEight: ["kiko_plays"] }, { preset: "stickers" })).toEqual({
      preset: "stickers",
      topEight: ["kiko_plays"],
    });
  });

  it("keeps an old accent, background and font in storage (ignored, not deleted)", () => {
    expect(mergeProfileTheme({ preset: "souls", accentColor: "#C9A25A", background: "dots", font: "grotesk" }, { preset: "default" })).toEqual({
      preset: "default",
      accentColor: "#C9A25A",
      background: "dots",
      font: "grotesk",
    });
  });

  it("starts from nothing when the stored value isn't an object", () => {
    expect(mergeProfileTheme(null, { preset: "stickers" })).toEqual({ preset: "stickers" });
    expect(mergeProfileTheme(["x"], { preset: "stickers" })).toEqual({ preset: "stickers" });
  });
});

it("names every preset", () => {
  expect(Object.keys(PROFILE_PRESET_NAMES).sort()).toEqual([...PROFILE_PRESETS].sort());
});

describe("normalizeSectionOrder", () => {
  it("defaults to showcase, games (About was removed on 2026-12-17)", () => {
    expect(normalizeSectionOrder(undefined)).toEqual(["showcase", "games"]);
    expect(normalizeSectionOrder([])).toEqual(["showcase", "games"]);
    expect(PROFILE_SECTIONS).toEqual(["showcase", "games"]);
  });

  it("keeps a full saved order", () => {
    expect(normalizeSectionOrder(["games", "showcase"])).toEqual(["games", "showcase"]);
  });

  it("appends sections missing from a saved order, in the default order (how 0.6's sections arrive)", () => {
    expect(normalizeSectionOrder(["games"])).toEqual(["games", "showcase"]);
  });

  it("drops unknown sections (the old About too) and duplicates", () => {
    expect(normalizeSectionOrder(["topEight", "bio", "games", "games", "activity", 3, null])).toEqual(["games", "showcase"]);
    expect(normalizeSectionOrder(["bio", "games", "showcase"])).toEqual(["games", "showcase"]);
  });

  it("never fails on junk", () => {
    for (const junk of [null, "bio", 7, { bio: 1 }, [[]]]) expect(normalizeSectionOrder(junk)).toEqual(["showcase", "games"]);
  });
});

describe("section order in the stored theme", () => {
  it("reads a saved order, normalised; a stored About is dropped", () => {
    expect(parseProfileTheme({ preset: "default", sectionOrder: ["bio", "games", "showcase"] }).sectionOrder).toEqual(["games", "showcase"]);
    expect(parseProfileTheme({ preset: "default", sectionOrder: ["bio"] }).sectionOrder).toEqual(DEFAULT_ORDER);
    expect(parseProfileTheme({ preset: "default", sectionOrder: "games" }).sectionOrder).toEqual(DEFAULT_ORDER);
  });

  it("saving refuses unknown sections (About too), and normalises the rest", () => {
    expect(profileLookInputSchema.safeParse({ preset: "default", sectionOrder: ["games", "topEight"] }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "default", sectionOrder: ["bio", "games"] }).success).toBe(false);
    expect(profileLookInputSchema.parse({ preset: "default", sectionOrder: ["games", "games"] }).sectionOrder).toEqual(["games", "showcase"]);
  });

  it("stores a changed order; the default isn't stored", () => {
    expect(mergeProfileTheme({ preset: "default" }, { preset: "default", sectionOrder: ["games", "showcase"] })).toEqual({
      preset: "default",
      sectionOrder: ["games", "showcase"],
    });
    expect(mergeProfileTheme({ preset: "default", sectionOrder: ["bio", "games", "showcase"] }, { preset: "default", sectionOrder: ["showcase", "games"] })).toEqual({
      preset: "default",
    });
  });

  it("names every section", () => {
    expect(Object.keys(PROFILE_SECTION_NAMES).sort()).toEqual([...PROFILE_SECTIONS].sort());
  });
});
