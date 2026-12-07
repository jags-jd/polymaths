import { describe, expect, it } from "vitest";

import { feelFor, notesFor } from "@/components/checklist/tick-fx";

// The DOM side (bounce, burst, set celebration, read-only views) is covered in
// a real browser: tests/e2e/tick-feel.spec.ts.

describe("notesFor", () => {
  it("climbs two semitones a step and adds a fifth on top", () => {
    const [a, b] = notesFor(440, 0, true);
    expect(a).toBeCloseTo(440);
    expect(b).toBeCloseTo(440 * 2 ** (7 / 12));
    expect(notesFor(440, 2, true)[0]).toBeCloseTo(440 * 2 ** (4 / 12));
  });

  it("is one lower note on untick", () => {
    expect(notesFor(400, 3, false)).toEqual([300]);
  });
});

describe("feelFor", () => {
  it("gives Mario square pixels and other games round pieces", () => {
    expect(feelFor("super-mario-world").round).toBe(false);
    expect(feelFor("yoshis-crafted-world").round).toBe(true);
  });

  it("falls back to the page's accent for a game without its own feel", () => {
    expect(feelFor("some-new-game").colors).toEqual([]);
  });
});
