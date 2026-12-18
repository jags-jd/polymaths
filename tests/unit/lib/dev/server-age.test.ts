import { describe, expect, it } from "vitest";

import { serverAgeReport, serverAgeWarning } from "@/lib/dev/server-age";

const HOUR = 3600;

describe("serverAgeWarning", () => {
  it("stays quiet under 6 hours", () => {
    expect(serverAgeWarning(0)).toBeNull();
    expect(serverAgeWarning(6 * HOUR - 1)).toBeNull();
  });

  it("warns from 6 hours, in hours", () => {
    expect(serverAgeWarning(6 * HOUR)).toBe("6 hours");
    expect(serverAgeWarning(47 * HOUR + 59 * 60)).toBe("47 hours");
  });

  it("counts days from 48 hours", () => {
    expect(serverAgeWarning(48 * HOUR)).toBe("2 days");
    expect(serverAgeWarning(4 * 24 * HOUR + 5 * HOUR)).toBe("4 days");
  });
});

describe("serverAgeReport", () => {
  const now = new Date("2026-12-18T12:00:00Z");

  it("says fresh under 6 hours", () => {
    const report = serverAgeReport({ uptimeSeconds: 2 * HOUR, pid: 2, parentPid: 1, port: "3100", now });
    expect(report.stale).toBe(false);
    expect(report.uptimeHours).toBe(2);
    expect(report.startedAt).toBe("2026-12-18T10:00:00.000Z");
  });

  it("gives a stale server's restart command and the parent process to stop", () => {
    const report = serverAgeReport({ uptimeSeconds: 7.5 * HOUR, pid: 30280, parentPid: 21580, port: "3100", now });
    expect(report.stale).toBe(true);
    expect(report.uptimeHours).toBe(7.5);
    expect(report.restart.command).toBe("pnpm dev:fresh --port 3100");
    expect(report.restart.steps[0]).toContain("taskkill /PID 21580 /T /F");
  });
});
