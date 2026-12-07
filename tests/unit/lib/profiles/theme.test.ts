import { describe, expect, it } from "vitest";

import { mergeProfileTheme, parseProfileTheme, PROFILE_PRESET_NAMES, PROFILE_PRESETS, profileLookInputSchema } from "@/lib/profiles/theme";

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
