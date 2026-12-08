import { describe, expect, it } from "vitest";

import { PROFILE_BACKGROUNDS, PROFILE_FONTS, PROFILE_PRESETS, LIGHT_PRESETS } from "@/lib/profiles/theme";
import {
  contrastRatio,
  GAME_TOKENS,
  gameTokens,
  mixHex,
  PROFILE_BOXES,
  PROFILE_DISPLAY_FONTS,
  PROFILE_PATTERNS,
  PROFILE_TOKEN_NAMES,
  profileHero,
  profileTokens,
  SKIN_TOKENS,
  THEMES,
  TIER_CARD_MUTED,
  TIER_CARD_TEXT,
  TIER_CARDS,
  TIER_COLORS,
  TIER_INK,
  tokensToCss,
  tokensToStyle,
} from "@/lib/themes/tokens";
import { games } from "@/data/games/registry";

describe("contrastRatio", () => {
  it("matches known values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
  });
});

// docs/themes.md: text on bg/surface, muted on surface and on-accent on accent
// must all be at least 4.5:1.
describe.each(Object.entries(THEMES))("theme %s", (_name, t) => {
  it.each([
    ["text", "bg", t.text, t.bg],
    ["text", "surface", t.text, t.surface],
    ["muted", "surface", t.muted, t.surface],
    ["on-accent", "accent", t["on-accent"], t.accent],
    ["header-text", "header-bg", t["header-text"], t["header-bg"]],
  ])("%s on %s is at least 4.5:1", (_a, _b, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

// Profile presets (phase 0.5 step 5): the same rules for every colour pair a
// profile draws, plus the panel titles and the totals.
describe.each(PROFILE_PRESETS.map((p) => [p, profileTokens(p)] as const))("profile preset %s", (_preset, t) => {
  it("defines every profile token", () => {
    for (const name of PROFILE_TOKEN_NAMES) expect(t[name], name).toBeTruthy();
  });

  it("loads nothing: no url() in any value (gradients of our own only)", () => {
    for (const value of Object.values(t)) expect(value).not.toMatch(/url\(/i);
  });

  it.each([
    ["text", "bg"],
    ["text", "surface"],
    ["text", "surface-2"],
    ["muted", "surface"],
    ["muted", "surface-2"],
    ["on-accent", "accent"],
    ["accent", "surface"],
    ["accent", "surface-2"],
    ["header-text", "header-bg"],
    ["panel-head-text", "panel-head-bg"],
    ["text", "total-bg"],
    ["total-text", "total-bg"],
  ])("%s on %s is at least 4.5:1", (fg, bg) => {
    const resolve = (v: string): string => (v.startsWith("var(--") ? resolve(t[v.slice(6, v.indexOf(")"))]!) : v === "transparent" ? t.surface! : v);
    expect(contrastRatio(resolve(t[fg]!), resolve(t[bg]!))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("smw-save-file skin", () => {
  const s = SKIN_TOKENS["smw-save-file"];
  it.each([
    ["ink on page", s["smw-ink"]!, s["smw-page"]!],
    ["ink on inner box", s["smw-ink"]!, s["smw-inner"]!],
    ["ink on pink row", s["smw-ink"]!, s["smw-row-a"]!],
    ["ink on gold row", s["smw-ink"]!, s["smw-row-b"]!],
    ["ink on frame", s["smw-ink"]!, s["smw-frame"]!],
    ["blue score on inner box", s["smw-blue"]!, s["smw-inner"]!],
    ["red percent on inner box", s["smw-red"]!, s["smw-inner"]!],
    ["header text", "#FFFFFF", s["header-bg"]!],
  ])("%s is at least 4.5:1", (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

// Every registered game's final tokens (theme + accent + overrides + skin) keep
// the same contrast rules, including white text on the accent (filled chips).
describe.each(games.map((g) => [g.slug, gameTokens(g)] as const))("game %s", (_slug, t) => {
  it.each([
    ["text", "bg"],
    ["text", "surface"],
    ["muted", "surface"],
    ["muted", "bg"],
    ["text", "surface-2"],
    ["muted", "surface-2"],
    ["muted", "done-bg"],
    ["on-accent", "accent"],
    ["accent", "surface"],
  ])("%s on %s is at least 4.5:1", (fg, bg) => {
    if (t[fg]!.startsWith("var(") || t[bg]!.startsWith("var(")) return;
    expect(contrastRatio(t[fg]!, t[bg]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("gameTokens", () => {
  it("applies a game's own overrides after the accent", () => {
    const t = gameTokens({ slug: "yoshis-crafted-world", theme: "nintendo", accent: "#1F7F2D" });
    expect(t.bg).toBe(GAME_TOKENS["yoshis-crafted-world"]!.bg);
    expect(t["header-bg"]).toBe("#1F7F2D");
    expect(t["header-stripe"]).toBe("#E5202E");
  });

  it("applies the accent, and on nintendo the header too", () => {
    const t = gameTokens({ theme: "nintendo", accent: "#1F7F2D" });
    expect(t.accent).toBe("#1F7F2D");
    expect(t["header-bg"]).toBe("#1F7F2D");
    expect(gameTokens({ theme: "souls", accent: "#AA0000" })["header-bg"]).toBe(THEMES.souls["header-bg"]);
  });

  it("layers the skin on top", () => {
    const t = gameTokens({ theme: "nintendo", skin: "smw-save-file" });
    expect(t["header-bg"]).toBe("#D3202A");
    expect(t["header-stripe"]).toBe("#1E4FBF");
    expect(t["smw-frame"]).toBe("#F8C030");
  });
});

describe("tokensToCss", () => {
  it("writes custom properties on :root", () => {
    expect(tokensToCss({ bg: "#FFF", "radius-card": "8px" })).toBe(":root{--bg:#FFF;--radius-card:8px;}");
  });
});

// Profile game boxes (docs/design/profile.html): white text sits on the empty
// part (titles) and on the fill (big numbers, with a shadow).
describe("PROFILE_BOXES", () => {
  it("has a box for every registered game", () => {
    expect(Object.keys(PROFILE_BOXES).sort()).toEqual(games.map((g) => g.slug).sort());
  });

  it.each(Object.entries(PROFILE_BOXES))("%s keeps white text readable", (_slug, box) => {
    expect(contrastRatio("#FFFFFF", box.empty)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FFFFFF", box.fill)).toBeGreaterThanOrEqual(3);
  });
});

describe("achievement tiers", () => {
  // Dark looks show the tier colour as text; light looks (data-tone="light") put it on a disc with TIER_INK.
  const darkPresets = PROFILE_PRESETS.filter((p) => !LIGHT_PRESETS.has(p));
  it.each(Object.entries(TIER_COLORS))("%s is readable as small text on every dark profile and as a pill", (_tier, color) => {
    for (const p of darkPresets) expect(contrastRatio(color, profileTokens(p)["surface-2"]!), p).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(TIER_INK, color)).toBeGreaterThanOrEqual(4.5);
  });

  // Shelf "tier plates": fixed per tier, the same on every profile look.
  it.each(Object.entries(TIER_CARDS))("%s shelf card keeps its text readable and its edge visible", (_tier, card) => {
    for (const ink of [TIER_CARD_TEXT, TIER_CARD_MUTED, card.word]) expect(contrastRatio(ink, card.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(card.edge, card.bg)).toBeGreaterThanOrEqual(2);
  });

  // Featured cards: white text and the tier word over the game's colour (`mid`, the solid hero; `deep`, behind the poster's text box).
  it.each(games.map((g) => [g.slug, profileHero(g)] as const))("%s featured card keeps text readable", (_slug, hero) => {
    for (const bg of [hero.mid, hero.deep]) {
      expect(contrastRatio("#FFFFFF", bg)).toBeGreaterThanOrEqual(4.5);
      for (const tier of Object.values(TIER_COLORS)) expect(contrastRatio(tier, bg)).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("mixHex", () => {
  it("mixes like color-mix in srgb", () => {
    expect(mixHex("#FFFFFF", "#000000", 0.5)).toBe("#808080");
    expect(mixHex("#D3202A", "#2A0E10", 1)).toBe("#D3202A");
  });
});

describe("tokensToStyle (the live preview's scoped tokens)", () => {
  it("turns every token into a custom property, values unchanged", () => {
    const tokens = profileTokens("smw");
    const style = tokensToStyle(tokens);
    expect(Object.keys(style)).toHaveLength(Object.keys(tokens).length);
    expect(style["--header-bg"]).toBe(tokens["header-bg"]);
    expect(Object.keys(style).every((k) => k.startsWith("--"))).toBe(true);
  });
});

describe("background patterns (#29)", () => {
  it("are CSS gradients in the preset's pattern colour, never images", () => {
    for (const pattern of Object.values(PROFILE_PATTERNS)) {
      expect(pattern.image).not.toMatch(/url\(/i);
      if (pattern.image !== "none") expect(pattern.image).toContain("var(--pattern-color)");
    }
  });

  it.each(PROFILE_PRESETS)("stay faint on the %s look (pattern colour at most 25%% opaque)", (preset) => {
    const alpha = Number(/rgba\([^)]*,\s*([\d.]+)\)/.exec(profileTokens(preset)["pattern-color"]!)?.[1]);
    expect(alpha).toBeGreaterThan(0);
    expect(alpha).toBeLessThanOrEqual(0.25);
  });

  it("a chosen pattern replaces the preset's own; the look's own leaves it alone", () => {
    expect(profileTokens("smw", { background: "preset" })["pattern-image"]).toBe(profileTokens("smw")["pattern-image"]);
    expect(profileTokens("smw", { background: "plain" })["pattern-image"]).toBe("none");
    for (const background of PROFILE_BACKGROUNDS.filter((b) => b !== "preset")) {
      const t = profileTokens("default", { background });
      expect(t["pattern-image"]).toBe(PROFILE_PATTERNS[background].image);
      expect(t["pattern-size"]).toBe(PROFILE_PATTERNS[background].size);
      expect(t["pattern-position"]).toBe(PROFILE_PATTERNS[background].position);
    }
  });

  it("doesn't change the preset's own tokens", () => {
    const before = JSON.stringify(profileTokens("default"));
    profileTokens("default", { background: "stars", accent: { color: "#FF8A80", onAccent: "#000000" } });
    expect(JSON.stringify(profileTokens("default"))).toBe(before);
  });
});

describe("display fonts (#30)", () => {
  it("sets the font with the mockup's size, weight and case, and nothing else", () => {
    for (const tokens of Object.values(PROFILE_DISPLAY_FONTS)) {
      expect(Object.keys(tokens).every((k) => ["font-display", "display-weight", "display-size", "display-case", "title-shadow", "initials-scale"].includes(k))).toBe(true);
    }
  });

  it("Press Start 2P stays small and at its one weight (never faked bold)", () => {
    expect(PROFILE_DISPLAY_FONTS.pixel["display-weight"]).toBe("400");
    expect(Number(PROFILE_DISPLAY_FONTS.pixel["display-size"])).toBeLessThanOrEqual(0.62);
  });

  it.each(PROFILE_PRESETS)("on %s, a chosen font changes titles only: body text and colours stay the preset's", (preset) => {
    const own = profileTokens(preset);
    for (const font of PROFILE_FONTS.filter((f) => f !== "preset")) {
      const t = profileTokens(preset, { font });
      expect(t["font-display"]).toBe(PROFILE_DISPLAY_FONTS[font]["font-display"]);
      expect(t["font-body"]).toBe(own["font-body"]);
      expect(t.text).toBe(own.text);
      expect(t.accent).toBe(own.accent);
      // Numbers keep the preset's own font, whatever the titles use.
      expect(t["font-number"]).toBe(own["font-number"] === "var(--font-display)" ? own["font-display"] : own["font-number"]);
    }
    expect(profileTokens(preset, { font: "preset" })).toEqual(own);
  });
});
