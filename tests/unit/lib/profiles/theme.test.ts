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

const DEFAULT_ORDER = ["showcase", "games", "bio"];
const DEFAULT_THEME = { preset: "default", sectionOrder: DEFAULT_ORDER };
const HIDDEN = PROFILE_PRESETS.filter((p) => !isPickablePreset(p));

describe("pickable looks (Jan, 2026-12-08)", () => {
  it("are Default and Yoshi only; the other four stay in the code, hidden", () => {
    expect(PICKABLE_PRESETS).toEqual(["default", "yoshi"]);
    expect(HIDDEN).toEqual(["smw", "stellar", "souls", "square"]);
  });
});

describe("parseProfileTheme (reading what's stored)", () => {
  it("reads an empty or missing theme as the default preset", () => {
    expect(parseProfileTheme({})).toEqual(DEFAULT_THEME);
    expect(parseProfileTheme(null)).toEqual(DEFAULT_THEME);
    expect(parseProfileTheme(undefined)).toEqual(DEFAULT_THEME);
  });

  it("reads a saved pickable preset", () => {
    expect(parseProfileTheme({ preset: "yoshi" })).toEqual({ preset: "yoshi", sectionOrder: DEFAULT_ORDER });
  });

  it.each(HIDDEN)("reads the hidden %s look as the default, keeping the order", (preset) => {
    expect(parseProfileTheme({ preset, sectionOrder: ["bio"] })).toEqual({ preset: "default", sectionOrder: ["bio", "showcase", "games"] });
  });

  it("never fails on junk: unknown presets, wrong types, arrays, strings", () => {
    for (const junk of [{ preset: "vaporwave" }, { preset: 3 }, { preset: "YOSHI" }, ["yoshi"], "yoshi"]) expect(parseProfileTheme(junk)).toEqual(DEFAULT_THEME);
  });

  it("ignores the accent, background and font players could pick until 2026-12-08, and keys it doesn't know", () => {
    expect(parseProfileTheme({ preset: "yoshi", accentColor: "#1F5C2E", background: "stars", font: "pixel", topEight: ["kiko_plays"], css: "body{}" })).toEqual({
      preset: "yoshi",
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
    expect(profileLookInputSchema.safeParse({ preset: "yoshi", css: "body{}" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "yoshi", accentColor: "#1F5C2E" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "yoshi", background: "dots" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "yoshi", font: "serif" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse("yoshi").success).toBe(false);
  });
});

describe("mergeProfileTheme", () => {
  it("puts the choice on top of what's stored and keeps keys it doesn't know", () => {
    expect(mergeProfileTheme({ preset: "default", topEight: ["kiko_plays"] }, { preset: "yoshi" })).toEqual({
      preset: "yoshi",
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
    expect(mergeProfileTheme(null, { preset: "yoshi" })).toEqual({ preset: "yoshi" });
    expect(mergeProfileTheme(["x"], { preset: "yoshi" })).toEqual({ preset: "yoshi" });
  });
});

it("names every preset", () => {
  expect(Object.keys(PROFILE_PRESET_NAMES).sort()).toEqual([...PROFILE_PRESETS].sort());
});

describe("normalizeSectionOrder", () => {
  it("defaults to showcase, games, about", () => {
    expect(normalizeSectionOrder(undefined)).toEqual(["showcase", "games", "bio"]);
    expect(normalizeSectionOrder([])).toEqual(["showcase", "games", "bio"]);
    expect(PROFILE_SECTIONS).toEqual(["showcase", "games", "bio"]);
  });

  it("keeps a full saved order", () => {
    expect(normalizeSectionOrder(["bio", "games", "showcase"])).toEqual(["bio", "games", "showcase"]);
  });

  it("appends sections missing from a saved order, in the default order (how 0.6's sections arrive)", () => {
    expect(normalizeSectionOrder(["bio"])).toEqual(["bio", "showcase", "games"]);
    expect(normalizeSectionOrder(["games", "bio"])).toEqual(["games", "bio", "showcase"]);
  });

  it("drops unknown sections and duplicates", () => {
    expect(normalizeSectionOrder(["topEight", "bio", "bio", "activity", "games", 3, null])).toEqual(["bio", "games", "showcase"]);
  });

  it("never fails on junk", () => {
    for (const junk of [null, "bio", 7, { bio: 1 }, [[]]]) expect(normalizeSectionOrder(junk)).toEqual(["showcase", "games", "bio"]);
  });
});

describe("section order in the stored theme", () => {
  it("reads a saved order, normalised", () => {
    expect(parseProfileTheme({ preset: "default", sectionOrder: ["bio"] }).sectionOrder).toEqual(["bio", "showcase", "games"]);
    expect(parseProfileTheme({ preset: "default", sectionOrder: "bio" }).sectionOrder).toEqual(DEFAULT_ORDER);
  });

  it("saving refuses unknown sections, and normalises the rest", () => {
    expect(profileLookInputSchema.safeParse({ preset: "default", sectionOrder: ["bio", "topEight"] }).success).toBe(false);
    expect(profileLookInputSchema.parse({ preset: "default", sectionOrder: ["bio", "bio"] }).sectionOrder).toEqual(["bio", "showcase", "games"]);
  });

  it("stores a changed order; the default isn't stored", () => {
    expect(mergeProfileTheme({ preset: "default" }, { preset: "default", sectionOrder: ["bio", "showcase", "games"] })).toEqual({
      preset: "default",
      sectionOrder: ["bio", "showcase", "games"],
    });
    expect(mergeProfileTheme({ preset: "default", sectionOrder: ["bio", "showcase", "games"] }, { preset: "default", sectionOrder: ["showcase", "games", "bio"] })).toEqual({
      preset: "default",
    });
  });

  it("names every section", () => {
    expect(Object.keys(PROFILE_SECTION_NAMES).sort()).toEqual([...PROFILE_SECTIONS].sort());
  });
});
