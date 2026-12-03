import { describe, expect, it } from "vitest";

import { formatChangeDate, IGN_CHANGE_DAYS, nextIgnChangeAt } from "@/lib/profiles/ign-change";

const NOW = new Date("2026-12-03T12:00:00Z");
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

describe("nextIgnChangeAt", () => {
  it("allows a change when the IGN has never changed", () => {
    expect(nextIgnChangeAt(null, NOW)).toBeNull();
  });

  it("locks the IGN for 30 days after a change", () => {
    expect(IGN_CHANGE_DAYS).toBe(30);
    expect(nextIgnChangeAt(daysAgo(1), NOW)).toEqual(new Date("2027-01-01T12:00:00Z"));
    expect(nextIgnChangeAt(daysAgo(29.9), NOW)).not.toBeNull();
  });

  it("unlocks once 30 days have passed", () => {
    expect(nextIgnChangeAt(daysAgo(30), NOW)).toBeNull();
    expect(nextIgnChangeAt(daysAgo(31), NOW)).toBeNull();
  });
});

describe("formatChangeDate", () => {
  it("writes the date in UTC, US style", () => {
    expect(formatChangeDate(new Date("2027-01-02T23:30:00Z"))).toBe("January 2, 2027");
  });
});
