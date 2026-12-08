import { describe, expect, it } from "vitest";

import {
  refusedAccent,
  ACCENT_MIN_CONTRAST,
  accentContrast,
  accentProblem,
  mergeProfileTheme,
  normalizeSectionOrder,
  onAccentFor,
  parseProfileTheme,
  PROFILE_BACKGROUND_NAMES,
  PROFILE_BACKGROUNDS,
  PROFILE_FONT_NAMES,
  PROFILE_FONTS,
  PROFILE_PRESET_NAMES,
  PROFILE_PRESETS,
  PROFILE_SECTION_NAMES,
  PROFILE_SECTIONS,
  profileLookInputSchema,
} from "@/lib/profiles/theme";
import { contrastRatio, PROFILE_PRESET_TOKENS } from "@/lib/themes/tokens";

const DEFAULT_ORDER = ["showcase", "games", "bio"];

describe("parseProfileTheme (reading what's stored)", () => {
  it("reads an empty or missing theme as the default preset", () => {
    expect(parseProfileTheme({})).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme(null)).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme(undefined)).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
  });

  it("reads a saved preset", () => {
    expect(parseProfileTheme({ preset: "smw" })).toEqual({ preset: "smw", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
  });

  it("never fails on junk: unknown presets, wrong types, arrays, strings", () => {
    expect(parseProfileTheme({ preset: "vaporwave" })).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme({ preset: 3 })).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme({ preset: "SMW" })).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme(["smw"])).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme("smw")).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
  });

  it("ignores keys it doesn't know (a later version's fields)", () => {
    expect(parseProfileTheme({ preset: "smw", topEight: ["kiko_plays"], css: "body{}" })).toEqual({ preset: "smw", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
  });
});

describe("profileLookInputSchema (saving from settings)", () => {
  it("accepts every preset", () => {
    for (const preset of PROFILE_PRESETS) expect(profileLookInputSchema.parse({ preset })).toEqual({ preset });
  });

  it("refuses unknown presets and extra keys instead of fixing them", () => {
    expect(profileLookInputSchema.safeParse({ preset: "vaporwave" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({}).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "smw", css: "body{}" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse("smw").success).toBe(false);
  });
});

describe("mergeProfileTheme", () => {
  it("puts the choice on top of what's stored and keeps keys it doesn't know", () => {
    expect(mergeProfileTheme({ preset: "default", topEight: ["kiko_plays"] }, { preset: "smw" })).toEqual({
      preset: "smw",
      topEight: ["kiko_plays"],
    });
  });

  it("starts from nothing when the stored value isn't an object", () => {
    expect(mergeProfileTheme(null, { preset: "smw" })).toEqual({ preset: "smw" });
    expect(mergeProfileTheme(["x"], { preset: "smw" })).toEqual({ preset: "smw" });
  });
});

it("names every preset", () => {
  expect(Object.keys(PROFILE_PRESET_NAMES).sort()).toEqual([...PROFILE_PRESETS].sort());
});

// --- Accent colour (#28) --------------------------------------------------------

// A pale mint that passes on the dark looks and fails on the light ones.
const MINT = "#7CE0C3";
// A deep green that passes on the light looks and fails on the dark ones.
const FOREST = "#1F5C2E";

describe.each(PROFILE_PRESETS)("accent on the %s look", (preset) => {
  const t = PROFILE_PRESET_TOKENS[preset];

  it("accepts the look's own accent", () => {
    expect(accentProblem(preset, t.accent!)).toBeNull();
  });

  it("refuses the look's own card colour, saying why", () => {
    const problem = accentProblem(preset, t.surface!);
    expect(problem).toContain(t.surface!.toUpperCase());
    expect(problem).toContain(PROFILE_PRESET_NAMES[preset]);
    expect(problem).toContain("needs 3:1");
  });

  it("measures against the cards", () => {
    expect(accentContrast(preset, MINT)).toBeCloseTo(contrastRatio(MINT, t.surface!), 6);
  });

  it("the same answer from the save schema", () => {
    for (const hex of [MINT, FOREST, t.accent!, t.surface!]) {
      const ok = accentContrast(preset, hex) >= ACCENT_MIN_CONTRAST;
      expect(profileLookInputSchema.safeParse({ preset, accentColor: hex }).success, `${hex} on ${preset}`).toBe(ok);
    }
  });
});

describe("accentProblem", () => {
  it("passes on dark looks and fails on light ones for a pale colour (and the other way round)", () => {
    for (const p of ["stellar", "souls", "square"] as const) {
      expect(accentProblem(p, MINT), p).toBeNull();
      expect(accentProblem(p, FOREST), p).not.toBeNull();
    }
    for (const p of ["default", "smw", "yoshi"] as const) {
      expect(accentProblem(p, MINT), p).not.toBeNull();
      expect(accentProblem(p, FOREST), p).toBeNull();
    }
  });

  it("never shows a refused ratio as 3.0:1", () => {
    // The grey just under 3:1 on the default cards.
    let hex = "#000000";
    let best = 0;
    for (let v = 0; v < 256; v++) {
      const h = `#${v.toString(16).padStart(2, "0").repeat(3)}`.toUpperCase();
      const r = accentContrast("default", h);
      if (r < 3 && r > best) [hex, best] = [h, r];
    }
    expect(accentProblem("default", hex)).toMatch(/\(2\.\d:1/);
  });
});

describe("onAccentFor", () => {
  it("picks black or white so text on the accent is at least 4.5:1, for any colour", () => {
    for (let r = 0; r < 256; r += 17)
      for (let g = 0; g < 256; g += 17)
        for (let b = 0; b < 256; b += 17) {
          const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
          expect(contrastRatio(hex, onAccentFor(hex)), hex).toBeGreaterThanOrEqual(4.5);
        }
  });
});

describe("accent in the stored theme", () => {
  it("reads a valid accent, in capitals", () => {
    expect(parseProfileTheme({ preset: "default", accentColor: "#1f5c2e" })).toEqual({ preset: "default", accentColor: "#1F5C2E", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
  });

  it("drops junk and accents that fail their look, keeping the preset", () => {
    expect(parseProfileTheme({ preset: "smw", accentColor: "red" })).toEqual({ preset: "smw", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme({ preset: "smw", accentColor: "#FF0000; background:url(x)" })).toEqual({ preset: "smw", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme({ preset: "smw", accentColor: MINT })).toEqual({ preset: "smw", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
    expect(parseProfileTheme({ preset: "default", accentColor: 7 })).toEqual({ preset: "default", background: "preset", font: "preset", sectionOrder: DEFAULT_ORDER });
  });

  it("saves null or no accent as the look's own; refuses a malformed one", () => {
    expect(profileLookInputSchema.parse({ preset: "default", accentColor: null })).toEqual({ preset: "default", accentColor: null });
    expect(profileLookInputSchema.parse({ preset: "default" })).toEqual({ preset: "default" });
    expect(profileLookInputSchema.parse({ preset: "default", accentColor: "#1f5c2e" })).toEqual({ preset: "default", accentColor: "#1F5C2E" });
    expect(profileLookInputSchema.safeParse({ preset: "default", accentColor: "ff8a80" }).success).toBe(false);
    expect(profileLookInputSchema.safeParse({ preset: "default", accentColor: "#FFF" }).success).toBe(false);
  });

  it("a refused accent comes back as one custom issue on accentColor, with the reason", () => {
    const result = profileLookInputSchema.safeParse({ preset: "smw", accentColor: MINT });
    expect(result.success).toBe(false);
    const issues = result.error!.issues;
    expect(issues).toHaveLength(1);
    expect(issues[0]!.code).toBe("custom");
    expect(issues[0]!.path).toEqual(["accentColor"]);
    expect(issues[0]!.message).toContain("too faint");
  });

  it("merging stores a chosen accent and removes a cleared one, keeping unknown keys", () => {
    expect(mergeProfileTheme({ preset: "default", topEight: ["kiko_plays"] }, { preset: "default", accentColor: "#1F5C2E" })).toEqual({
      preset: "default",
      accentColor: "#1F5C2E",
      topEight: ["kiko_plays"],
    });
    expect(mergeProfileTheme({ preset: "default", accentColor: "#1F5C2E", topEight: ["kiko_plays"] }, { preset: "smw", accentColor: null })).toEqual({
      preset: "smw",
      topEight: ["kiko_plays"],
    });
    expect(mergeProfileTheme({ preset: "default", accentColor: "#1F5C2E" }, { preset: "default" })).toEqual({ preset: "default" });
  });
});

// --- Background pattern (#29) ---------------------------------------------------

describe("background in the stored theme", () => {
  it("reads every background; anything else is the look's own", () => {
    for (const background of PROFILE_BACKGROUNDS) expect(parseProfileTheme({ preset: "souls", background }).background).toBe(background);
    expect(parseProfileTheme({ preset: "souls" }).background).toBe("preset");
    expect(parseProfileTheme({ preset: "souls", background: "hearts" }).background).toBe("preset");
    expect(parseProfileTheme({ preset: "souls", background: "url(x)" }).background).toBe("preset");
  });

  it("a dropped accent keeps the background", () => {
    expect(parseProfileTheme({ preset: "smw", accentColor: "#7CE0C3", background: "grid" })).toEqual({ preset: "smw", background: "grid", font: "preset", sectionOrder: DEFAULT_ORDER });
  });

  it("saves a known background and refuses others", () => {
    expect(profileLookInputSchema.parse({ preset: "default", background: "stars" })).toEqual({ preset: "default", background: "stars" });
    expect(profileLookInputSchema.safeParse({ preset: "default", background: "hearts" }).success).toBe(false);
  });

  it("stores a chosen background; the look's own isn't stored", () => {
    expect(mergeProfileTheme({ preset: "default" }, { preset: "default", background: "dots" })).toEqual({ preset: "default", background: "dots" });
    expect(mergeProfileTheme({ preset: "default", background: "dots" }, { preset: "default", background: "preset", font: "preset" })).toEqual({ preset: "default" });
    expect(mergeProfileTheme({ preset: "default", background: "dots" }, { preset: "smw" })).toEqual({ preset: "smw" });
  });

  it("names every background", () => {
    expect(Object.keys(PROFILE_BACKGROUND_NAMES).sort()).toEqual([...PROFILE_BACKGROUNDS].sort());
  });
});

// --- Display font (#30) ----------------------------------------------------------

describe("font in the stored theme", () => {
  it("reads every font; anything else is the look's own", () => {
    for (const font of PROFILE_FONTS) expect(parseProfileTheme({ preset: "default", font }).font).toBe(font);
    expect(parseProfileTheme({ preset: "default" }).font).toBe("preset");
    expect(parseProfileTheme({ preset: "default", font: "Comic Sans" }).font).toBe("preset");
  });

  it("saves a known font and refuses others", () => {
    expect(profileLookInputSchema.parse({ preset: "default", font: "serif" })).toEqual({ preset: "default", font: "serif" });
    expect(profileLookInputSchema.safeParse({ preset: "default", font: "Comic Sans" }).success).toBe(false);
  });

  it("stores a chosen font; the look's own isn't stored", () => {
    expect(mergeProfileTheme({ preset: "default" }, { preset: "default", font: "tech" })).toEqual({ preset: "default", font: "tech" });
    expect(mergeProfileTheme({ preset: "default", font: "tech" }, { preset: "default", font: "preset" })).toEqual({ preset: "default" });
  });

  it("names every font", () => {
    expect(Object.keys(PROFILE_FONT_NAMES).sort()).toEqual([...PROFILE_FONTS].sort());
  });
});

// --- Section order (#31) ---------------------------------------------------------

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

describe("refusedAccent", () => {
  it("finds a saved accent its saved look refuses (mint on the white Default look)", () => {
    expect(refusedAccent({ preset: "default", accentColor: "#7ce0c3" })).toBe("#7CE0C3");
    // …which reads as the look's own.
    expect(parseProfileTheme({ preset: "default", accentColor: "#7CE0C3" }).accentColor).toBeUndefined();
  });

  it("is null for an accent that passes, no accent, or junk", () => {
    expect(refusedAccent({ preset: "stellar", accentColor: "#7CE0C3" })).toBeNull();
    expect(refusedAccent({ preset: "default", accentColor: FOREST })).toBeNull();
    expect(refusedAccent({ preset: "default" })).toBeNull();
    expect(refusedAccent({ preset: "default", accentColor: "red" })).toBeNull();
    expect(refusedAccent(null)).toBeNull();
  });
});
