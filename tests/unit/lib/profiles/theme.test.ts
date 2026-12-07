import { describe, expect, it } from "vitest";

import {
  ACCENT_MIN_CONTRAST,
  accentContrast,
  accentProblem,
  mergeProfileTheme,
  onAccentFor,
  parseProfileTheme,
  PROFILE_PRESET_NAMES,
  PROFILE_PRESETS,
  profileLookInputSchema,
} from "@/lib/profiles/theme";
import { contrastRatio, PROFILE_PRESET_TOKENS } from "@/lib/themes/tokens";

describe("parseProfileTheme (reading what's stored)", () => {
  it("reads an empty or missing theme as the default preset", () => {
    expect(parseProfileTheme({})).toEqual({ preset: "default" });
    expect(parseProfileTheme(null)).toEqual({ preset: "default" });
    expect(parseProfileTheme(undefined)).toEqual({ preset: "default" });
  });

  it("reads a saved preset", () => {
    expect(parseProfileTheme({ preset: "smw" })).toEqual({ preset: "smw" });
  });

  it("never fails on junk: unknown presets, wrong types, arrays, strings", () => {
    expect(parseProfileTheme({ preset: "vaporwave" })).toEqual({ preset: "default" });
    expect(parseProfileTheme({ preset: 3 })).toEqual({ preset: "default" });
    expect(parseProfileTheme({ preset: "SMW" })).toEqual({ preset: "default" });
    expect(parseProfileTheme(["smw"])).toEqual({ preset: "default" });
    expect(parseProfileTheme("smw")).toEqual({ preset: "default" });
  });

  it("ignores keys it doesn't know (a later version's fields)", () => {
    expect(parseProfileTheme({ preset: "smw", sectionOrder: ["games"], css: "body{}" })).toEqual({ preset: "smw" });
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
    expect(mergeProfileTheme({ preset: "default", sectionOrder: ["games", "bio"] }, { preset: "smw" })).toEqual({
      preset: "smw",
      sectionOrder: ["games", "bio"],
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
    for (const p of ["default", "stellar", "souls", "square"] as const) {
      expect(accentProblem(p, MINT), p).toBeNull();
      expect(accentProblem(p, FOREST), p).not.toBeNull();
    }
    for (const p of ["smw", "yoshi"] as const) {
      expect(accentProblem(p, MINT), p).not.toBeNull();
      expect(accentProblem(p, FOREST), p).toBeNull();
    }
  });

  it("never shows a refused ratio as 3.0:1", () => {
    // Just under 3:1 on the default cards.
    let hex = "#000000";
    for (let v = 0; v < 256; v++) {
      const h = `#${v.toString(16).padStart(2, "0").repeat(3)}`.toUpperCase();
      const r = accentContrast("default", h);
      if (r < 3) hex = h;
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
    expect(parseProfileTheme({ preset: "default", accentColor: "#ff8a80" })).toEqual({ preset: "default", accentColor: "#FF8A80" });
  });

  it("drops junk and accents that fail their look, keeping the preset", () => {
    expect(parseProfileTheme({ preset: "smw", accentColor: "red" })).toEqual({ preset: "smw" });
    expect(parseProfileTheme({ preset: "smw", accentColor: "#FF0000; background:url(x)" })).toEqual({ preset: "smw" });
    expect(parseProfileTheme({ preset: "smw", accentColor: MINT })).toEqual({ preset: "smw" });
    expect(parseProfileTheme({ preset: "default", accentColor: 7 })).toEqual({ preset: "default" });
  });

  it("saves null or no accent as the look's own; refuses a malformed one", () => {
    expect(profileLookInputSchema.parse({ preset: "default", accentColor: null })).toEqual({ preset: "default", accentColor: null });
    expect(profileLookInputSchema.parse({ preset: "default" })).toEqual({ preset: "default" });
    expect(profileLookInputSchema.parse({ preset: "default", accentColor: "#ff8a80" })).toEqual({ preset: "default", accentColor: "#FF8A80" });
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
    expect(mergeProfileTheme({ preset: "default", sectionOrder: ["bio"] }, { preset: "default", accentColor: "#FF8A80" })).toEqual({
      preset: "default",
      accentColor: "#FF8A80",
      sectionOrder: ["bio"],
    });
    expect(mergeProfileTheme({ preset: "default", accentColor: "#FF8A80", sectionOrder: ["bio"] }, { preset: "smw", accentColor: null })).toEqual({
      preset: "smw",
      sectionOrder: ["bio"],
    });
    expect(mergeProfileTheme({ preset: "default", accentColor: "#FF8A80" }, { preset: "default" })).toEqual({ preset: "default" });
  });
});
